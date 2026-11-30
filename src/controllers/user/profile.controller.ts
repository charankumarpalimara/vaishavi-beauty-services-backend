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
    const updated = await userService.updateProfile(
      userId,
      req.body
    );
    const responseUser = updated || { ...authUser, ...req.body };
    return ApiResponse.success(res, responseUser, { message: "Profile updated successfully." });
  },
};

export default userProfileController;
