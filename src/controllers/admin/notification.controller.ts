import { Request, Response } from "express";
import { notificationService } from "../../services/notification.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const adminNotificationController = {
  async getNotifications(req: Request, res: Response) {
    const { page, limit, search, q } = req.query as Record<
      string,
      string | undefined
    >;
    const result = await notificationService.getHistory({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search: search || q,
    });

    return ApiResponse.success(res, result.logs, {
      meta: {
        pagination: result.pagination,
        stats: result.stats,
      },
    });
  },

  async sendNotification(req: Request, res: Response) {
    const result = await notificationService.sendAdminPush(req.body);
    return ApiResponse.created(res, result, {
      message:
        result.status === "sent"
          ? "Push notification sent successfully."
          : result.errorMessage || "Notification logged.",
    });
  },
};

export default adminNotificationController;
