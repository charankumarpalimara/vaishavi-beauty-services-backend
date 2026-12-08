import mongoose from "mongoose";
import { getMessaging } from "firebase-admin/messaging";
import { firebaseAdminApp } from "../config/firebase.config.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { NotificationLogModel, UserModel } from "../models/index.js";
import { BadRequestError } from "../errors/badRequestError.js";
import { NotFoundError } from "../errors/notFoundError.js";
import { cleanPhoneNum } from "./auth.service.js";
import logger from "../utils/logger.js";

export interface PushNotificationPayload {
  token: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface SendPushRequest {
  title: string;
  body: string;
  targetType?: "all" | "user" | "token";
  userId?: string;
  token?: string;
  data?: Record<string, string>;
}

export class NotificationService {
  public isEnabled(): boolean {
    return firebaseAdminApp !== null;
  }

  public async sendToDevice({
    token,
    title,
    body,
    data,
  }: PushNotificationPayload): Promise<string | null> {
    if (!firebaseAdminApp || !token.trim()) {
      return null;
    }

    try {
      const messageId = await getMessaging(firebaseAdminApp).send({
        token: token.trim(),
        notification: { title, body },
        data,
      });
      return messageId;
    } catch (err) {
      logger.warn("⚠️ Failed to send FCM notification:", err);
      return null;
    }
  }

  public async getHistory(params: {
    page?: number;
    limit?: number;
    search?: string;
  } = {}) {
    ensureDatabaseConnected();
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 15));
    const skip = (page - 1) * limit;

    const query: Record<string, unknown> = {};
    const cleanSearch = (params.search || "").trim();
    if (cleanSearch) {
      const escaped = cleanSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { body: { $regex: escaped, $options: "i" } },
        { targetName: { $regex: escaped, $options: "i" } },
      ];
    }

    const [logs, total, registeredDevices, totalSentLogs] = await Promise.all([
      NotificationLogModel.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      NotificationLogModel.countDocuments(query),
      UserModel.countDocuments({
        fcmToken: { $exists: true, $nin: ["", null] },
        isActive: true,
      }),
      NotificationLogModel.countDocuments(),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      stats: {
        firebaseEnabled: this.isEnabled(),
        registeredDevices,
        totalCampaigns: totalSentLogs,
      },
    };
  }

  public async sendAdminPush(input: SendPushRequest) {
    ensureDatabaseConnected();

    const title = (input.title || "").trim();
    const body = (input.body || "").trim();
    const targetType = input.targetType || "all";

    if (!title) throw new BadRequestError("Notification title is required.");
    if (!body) throw new BadRequestError("Notification message is required.");

    let tokens: string[] = [];
    let targetName = "All Registered Devices";
    let targetUserId: string | undefined;

    if (targetType === "token") {
      const cleanToken = (input.token || "").trim();
      if (!cleanToken) {
        throw new BadRequestError("FCM device token is required.");
      }
      tokens = [cleanToken];
      targetName = `Token (${cleanToken.slice(0, 12)}...)`;
    } else if (targetType === "user") {
      const rawTarget = (
        input.userId ||
        (input as unknown as Record<string, string>).id ||
        (input as unknown as Record<string, string>).phone ||
        ""
      ).trim();
      if (!rawTarget) {
        throw new BadRequestError("Please select a customer.");
      }

      const cleanPhone = cleanPhoneNum(rawTarget);
      const orConditions: Record<string, unknown>[] = [
        { id: rawTarget },
        { phone: rawTarget },
        { email: rawTarget.toLowerCase() },
      ];
      if (cleanPhone && cleanPhone.length >= 10) {
        orConditions.push(
          { phone: cleanPhone },
          { phone: `+91${cleanPhone}` },
          { phone: `+91 ${cleanPhone}` }
        );
      }
      if (mongoose.Types.ObjectId.isValid(rawTarget)) {
        orConditions.push({ _id: rawTarget });
      }

      const user = await UserModel.findOne({ $or: orConditions })
        .select("id name phone fcmToken")
        .lean();
      if (!user) {
        throw new NotFoundError("Customer not found.");
      }
      targetUserId = user._id.toString();
      targetName = `${user.name} (${user.phone})`;
      if (user.fcmToken) {
        tokens = [user.fcmToken];
      }
    } else {
      const users = await UserModel.find({
        fcmToken: { $exists: true, $nin: ["", null] },
        isActive: true,
      })
        .select("fcmToken")
        .lean();
      tokens = users
        .map((u) => u.fcmToken)
        .filter((t): t is string => Boolean(t && t.trim()));
    }

    let successCount = 0;
    let failureCount = 0;
    let status: "sent" | "partial" | "failed" | "skipped" = "sent";
    let errorMessage: string | undefined;

    if (!firebaseAdminApp) {
      status = "skipped";
      errorMessage =
        "Firebase Admin service account not configured on backend (FIREBASE_SERVICE_ACCOUNT_JSON).";
    } else if (tokens.length === 0) {
      status = "skipped";
      errorMessage = "No registered FCM device tokens found for this target.";
    } else {
      const messaging = getMessaging(firebaseAdminApp);
      const chunkSize = 500;
      for (let i = 0; i < tokens.length; i += chunkSize) {
        const chunk = tokens.slice(i, i + chunkSize);
        try {
          const resp = await messaging.sendEachForMulticast({
            tokens: chunk,
            notification: { title, body },
            data: input.data,
            android: {
              priority: "high",
              notification: {
                channelId: "vaishnavi_beauty_high_importance",
                sound: "default",
              },
            },
            apns: {
              payload: {
                aps: {
                  sound: "default",
                },
              },
            },
          });
          successCount += resp.successCount;
          failureCount += resp.failureCount;

          const failedErrors = resp.responses
            .filter((r) => !r.success && r.error)
            .map((r) => `${r.error?.code || "error"}: ${r.error?.message || "Unknown"}`);
          if (failedErrors.length > 0) {
            logger.error("❌ [FCM Multicast Error]:", failedErrors);
            errorMessage = failedErrors[0];
          }
        } catch (err) {
          failureCount += chunk.length;
          errorMessage = err instanceof Error ? err.message : "FCM send failed";
        }
      }

      if (successCount > 0 && failureCount > 0) status = "partial";
      else if (successCount === 0 && failureCount > 0) status = "failed";
      else status = "sent";
    }

    const log = await NotificationLogModel.create({
      id: `notif-${Date.now()}`,
      title,
      body,
      targetType,
      targetUserId,
      targetName,
      totalTargeted: tokens.length,
      successCount,
      failureCount,
      status,
      errorMessage,
    });

    return log.toJSON();
  }
}

export const notificationService = new NotificationService();
