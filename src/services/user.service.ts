import bcrypt from "bcryptjs";
import { UserModel, IUser } from "../models/index.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { NotFoundError } from "../errors/notFoundError.js";
import { BadRequestError } from "../errors/badRequestError.js";
import { ConflictError } from "../errors/conflictError.js";
import { UnauthorizedError } from "../errors/unauthorizedError.js";
import { cleanPhoneNum } from "./auth.service.js";
import { uploadService } from "./upload.service.js";

const SAFE_USER_PROJECTION = "-password -resetPasswordOtp -resetPasswordOtpExpiresAt";

export interface AdminUserListFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  isActive?: string | boolean;
  role?: string;
  fromDate?: string;
  toDate?: string;
  sortBy?: string;
  sortOrder?: string;
}

export class UserService {
  // 1. Get all registered customers with pagination, search, filtering & stats (admin)
  async getUsers(filters: AdminUserListFilters = {}) {
    ensureDatabaseConnected();

    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 20));
    const skip = (page - 1) * limit;

    const query: Record<string, unknown> = {};

    const cleanSearch = (filters.search || "").trim();
    if (cleanSearch) {
      const escaped = cleanSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = { $regex: escaped, $options: "i" };
      query.$or = [
        { name: regex },
        { phone: regex },
        { email: regex },
        { id: regex },
        { address: regex },
      ];
    }

    if (filters.isActive !== undefined && filters.isActive !== "") {
      if (filters.isActive === true || filters.isActive === "true") {
        query.isActive = true;
      } else if (filters.isActive === false || filters.isActive === "false") {
        query.isActive = { $ne: true };
      }
    } else if (filters.status) {
      const s = filters.status.trim().toLowerCase();
      if (s === "active") query.isActive = true;
      else if (s === "inactive" || s === "blocked") query.isActive = { $ne: true };
    }

    if (filters.role && ["user", "admin"].includes(filters.role.trim().toLowerCase())) {
      query.role = filters.role.trim().toLowerCase();
    }

    if (filters.fromDate || filters.toDate) {
      const createdAtFilter: Record<string, Date> = {};
      if (filters.fromDate) {
        const from = new Date(filters.fromDate);
        if (!isNaN(from.getTime())) createdAtFilter.$gte = from;
      }
      if (filters.toDate) {
        const to = new Date(filters.toDate);
        if (!isNaN(to.getTime())) {
          to.setHours(23, 59, 59, 999);
          createdAtFilter.$lte = to;
        }
      }
      if (Object.keys(createdAtFilter).length > 0) {
        query.createdAt = createdAtFilter;
      }
    }

    const allowedSortFields = new Set(["createdAt", "updatedAt", "name", "phone", "email"]);
    const sortField =
      filters.sortBy && allowedSortFields.has(filters.sortBy)
        ? filters.sortBy
        : "createdAt";
    const sortDir = filters.sortOrder?.toLowerCase() === "asc" ? 1 : -1;

    const [users, total, totalUsers, activeUsers] = await Promise.all([
      UserModel.find(query)
        .select(SAFE_USER_PROJECTION)
        .sort({ [sortField]: sortDir })
        .skip(skip)
        .limit(limit)
        .lean(),
      UserModel.countDocuments(query),
      UserModel.countDocuments(),
      UserModel.countDocuments({ isActive: true }),
    ]);

    const resolvedUsers = await Promise.all(
      users.map(async (u) => {
        if (u.photoUrl) {
          u.photoUrl = await uploadService.refreshR2UrlIfNeeded(u.photoUrl);
        }
        return u;
      })
    );

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      users: resolvedUsers,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      stats: {
        totalUsers,
        activeUsers,
        inactiveUsers: Math.max(0, totalUsers - activeUsers),
      },
    };
  }

  // 1b. Get customer summary stats (admin)
  async getUserStats() {
    ensureDatabaseConnected();
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [totalUsers, activeUsers, newThisMonth] = await Promise.all([
      UserModel.countDocuments(),
      UserModel.countDocuments({ isActive: true }),
      UserModel.countDocuments({ createdAt: { $gte: startOfMonth } }),
    ]);

    return {
      totalUsers,
      activeUsers,
      inactiveUsers: Math.max(0, totalUsers - activeUsers),
      newThisMonth,
    };
  }

  // 2. Get customer by ID or phone (admin)
  async getUserById(id: string) {
    ensureDatabaseConnected();
    const user = await UserModel.findOne({ $or: [{ id }, { phone: id }] })
      .select(SAFE_USER_PROJECTION)
      .lean();
    if (!user) throw new NotFoundError("User not found");
    if (user.photoUrl) {
      user.photoUrl = await uploadService.refreshR2UrlIfNeeded(user.photoUrl);
    }
    return user;
  }

  // 2b. Create customer (admin)
  async createUser(data: Partial<IUser> & { password?: string }) {
    ensureDatabaseConnected();
    const cleanName = (data.name || "").trim();
    const cleanPhone = cleanPhoneNum(data.phone || "");

    if (!cleanName) {
      throw new BadRequestError("Customer name is required.");
    }
    if (!cleanPhone || cleanPhone.length < 10) {
      throw new BadRequestError("Valid 10-digit mobile number is required.");
    }

    const existing = await UserModel.findOne({
      $or: [{ phone: cleanPhone }, { phone: `+91${cleanPhone}` }],
    }).lean();
    if (existing) {
      throw new ConflictError("A customer with this phone number already exists.");
    }

    const hashedPassword =
      data.password && data.password.trim().length >= 6
        ? await bcrypt.hash(data.password.trim(), 10)
        : undefined;

    const created = await UserModel.create({
      id: `usr-${Date.now()}`,
      name: cleanName,
      phone: cleanPhone,
      email: data.email ? data.email.trim().toLowerCase() : undefined,
      password: hashedPassword,
      address: data.address ? data.address.trim() : "",
      notes: data.notes ? data.notes.trim() : "",
      photoUrl: data.photoUrl,
      role: "user",
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
    });

    return created.toJSON();
  }

  // 2c. Update customer by ID or phone (admin)
  async updateUserById(
    id: string,
    updates: Partial<IUser> & { password?: string }
  ) {
    ensureDatabaseConnected();
    const fieldsToUpdate: Record<string, unknown> = {};

    if (updates.name !== undefined && updates.name.trim()) {
      fieldsToUpdate.name = updates.name.trim();
    }
    if (updates.phone !== undefined && updates.phone.trim()) {
      const cleanPhone = cleanPhoneNum(updates.phone);
      if (cleanPhone.length < 10) {
        throw new BadRequestError("Valid 10-digit mobile number is required.");
      }
      fieldsToUpdate.phone = cleanPhone;
    }
    if (updates.email !== undefined) {
      fieldsToUpdate.email = updates.email
        ? updates.email.trim().toLowerCase()
        : null;
    }
    if (updates.address !== undefined) {
      fieldsToUpdate.address = updates.address.trim();
    }
    if (updates.notes !== undefined) {
      fieldsToUpdate.notes = updates.notes.trim();
    }
    if (updates.photoUrl !== undefined) {
      fieldsToUpdate.photoUrl = updates.photoUrl;
    }
    if (updates.isActive !== undefined) {
      fieldsToUpdate.isActive = Boolean(updates.isActive);
    }
    if (updates.password && updates.password.trim().length >= 6) {
      fieldsToUpdate.password = await bcrypt.hash(updates.password.trim(), 10);
    }

    const updated = await UserModel.findOneAndUpdate(
      { $or: [{ id }, { phone: id }] },
      fieldsToUpdate,
      { new: true }
    )
      .select(SAFE_USER_PROJECTION)
      .lean();
    if (!updated) throw new NotFoundError("User not found");
    if (updated.photoUrl) {
      updated.photoUrl = await uploadService.refreshR2UrlIfNeeded(updated.photoUrl);
    }
    return updated;
  }

  // 2d. Toggle or set customer active status (admin)
  async toggleUserStatus(id: string, isActive?: boolean) {
    ensureDatabaseConnected();
    const user = await UserModel.findOne({ $or: [{ id }, { phone: id }] });
    if (!user) throw new NotFoundError("User not found");

    user.isActive = isActive !== undefined ? Boolean(isActive) : !user.isActive;
    await user.save();
    return user.toJSON();
  }

  // 2e. Delete customer by ID or phone (admin)
  async deleteUserById(id: string) {
    ensureDatabaseConnected();
    const deleted = await UserModel.findOneAndDelete({
      $or: [{ id }, { phone: id }],
    })
      .select(SAFE_USER_PROJECTION)
      .lean();
    if (!deleted) throw new NotFoundError("User not found");
    return deleted;
  }

  // 3. Get customer profile by token user (client)
  async getProfile(userIdOrPhone: string) {
    ensureDatabaseConnected();
    const user = await UserModel.findOne({
      $or: [{ id: userIdOrPhone }, { phone: userIdOrPhone }],
    })
      .select("-password -resetPasswordOtp -resetPasswordOtpExpiresAt")
      .lean();
    if (!user) throw new NotFoundError("User profile not found");
    if (user.photoUrl) {
      user.photoUrl = await uploadService.refreshR2UrlIfNeeded(user.photoUrl);
    }
    return user;
  }

  // 4. Update customer profile (client)
  async updateProfile(userIdOrPhone: string, updates: Partial<IUser> & { password?: string }) {
    ensureDatabaseConnected();
    const fieldsToUpdate: Record<string, unknown> = {};

    if (updates.name) fieldsToUpdate.name = updates.name.trim();
    if (updates.phone) fieldsToUpdate.phone = cleanPhoneNum(updates.phone);
    if (updates.email !== undefined) fieldsToUpdate.email = updates.email ? updates.email.trim().toLowerCase() : null;
    if (updates.address !== undefined) fieldsToUpdate.address = updates.address.trim();
    if (updates.notes !== undefined) fieldsToUpdate.notes = updates.notes.trim();
    if (updates.photoUrl !== undefined) fieldsToUpdate.photoUrl = updates.photoUrl;
    if (updates.fcmToken !== undefined) fieldsToUpdate.fcmToken = updates.fcmToken;
    if (updates.password && updates.password.trim().length >= 6) {
      fieldsToUpdate.password = await bcrypt.hash(updates.password.trim(), 10);
    }

    const updated = await UserModel.findOneAndUpdate(
      { $or: [{ id: userIdOrPhone }, { phone: userIdOrPhone }] },
      fieldsToUpdate,
      { new: true }
    )
      .select("-password -resetPasswordOtp -resetPasswordOtpExpiresAt")
      .lean();
    if (!updated) throw new NotFoundError("User profile not found");
    return updated;
  }

  // 5. Update customer password with current password verification
  async updatePassword(
    userIdOrPhone: string,
    currentPassword: string | undefined,
    newPassword: string | undefined
  ) {
    ensureDatabaseConnected();
    const cleanNew = (newPassword || "").trim();
    const cleanCurrent = (currentPassword || "").trim();

    if (!cleanNew || cleanNew.length < 6) {
      throw new BadRequestError("New password must be at least 6 characters.");
    }

    const user = await UserModel.findOne({
      $or: [{ id: userIdOrPhone }, { phone: userIdOrPhone }],
    });
    if (!user) {
      throw new NotFoundError("User profile not found");
    }

    if (user.password) {
      if (!cleanCurrent) {
        throw new BadRequestError("Current password is required.");
      }
      const isMatch = await user.comparePassword(cleanCurrent);
      if (!isMatch) {
        throw new UnauthorizedError("Current password is incorrect.");
      }
    }

    user.password = await bcrypt.hash(cleanNew, 10);
    await user.save();
    return { updated: true };
  }
}

export const userService = new UserService();
