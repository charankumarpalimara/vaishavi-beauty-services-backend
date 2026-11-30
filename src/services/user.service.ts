import bcrypt from "bcryptjs";
import { UserModel, IUser } from "../models/index.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { NotFoundError } from "../errors/notFoundError.js";
import { cleanPhoneNum } from "./auth.service.js";

export class UserService {
  // 1. Get all registered customers (admin)
  async getUsers() {
    ensureDatabaseConnected();
    return UserModel.find().sort({ createdAt: -1 }).lean();
  }

  // 2. Get customer by ID or phone (admin)
  async getUserById(id: string) {
    ensureDatabaseConnected();
    const user = await UserModel.findOne({ $or: [{ id }, { phone: id }] }).lean();
    if (!user) throw new NotFoundError("User not found");
    return user;
  }

  // 3. Get customer profile by token user (client)
  async getProfile(userIdOrPhone: string) {
    ensureDatabaseConnected();
    const user = await UserModel.findOne({
      $or: [{ id: userIdOrPhone }, { phone: userIdOrPhone }],
    }).lean();
    if (!user) throw new NotFoundError("User profile not found");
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
    if (updates.password && updates.password.trim().length >= 6) {
      fieldsToUpdate.password = await bcrypt.hash(updates.password.trim(), 10);
    }

    const updated = await UserModel.findOneAndUpdate(
      { $or: [{ id: userIdOrPhone }, { phone: userIdOrPhone }] },
      fieldsToUpdate,
      { new: true }
    ).lean();
    if (!updated) throw new NotFoundError("User profile not found");
    return updated;
  }
}

export const userService = new UserService();
