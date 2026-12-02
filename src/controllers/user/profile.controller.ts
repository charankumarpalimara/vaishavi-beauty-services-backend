import { Request, Response } from "express";
import { userService } from "../../services/user.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { UnauthorizedError } from "../../errors/unauthorizedError.js";

export const userProfileController = {
  async getProfile(req: Request, res: Response) {
    const authUser = req.user;
    if (!authUser) throw new UnauthorizedError("Unauthorized");

    const userId = (authUser.id || authUser.phone || "") as string;
    const user = await userService.getProfile(userId);
    return ApiResponse.success(res, user || authUser);
  },

  async updateProfile(req: Request, res: Response) {
    const authUser = req.user;
    if (!authUser) throw new UnauthorizedError("Unauthorized");

    const userId = (authUser.id || authUser.phone || "") as string;
    const updates = { ...req.body };
    if (req.body?.imageUrl && !updates.photoUrl) {
      updates.photoUrl = req.body.imageUrl;
    }
    const updated = await userService.updateProfile(userId, updates);
    const responseUser = updated || { ...authUser, ...updates };
    return ApiResponse.success(res, responseUser, { message: "Profile updated successfully." });
  },

  async updatePassword(req: Request, res: Response) {
    const authUser = req.user;
    if (!authUser) throw new UnauthorizedError("Unauthorized");

    const userId = (authUser.id || authUser.phone || "") as string;
    const { currentPassword, oldPassword, newPassword, password } = req.body;

    const result = await userService.updatePassword(
      userId,
      currentPassword ?? oldPassword,
      newPassword ?? password
    );
    return ApiResponse.success(res, result, {
      message: "Password updated successfully.",
    });
  },
};

export default userProfileController;
