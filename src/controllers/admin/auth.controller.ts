import { Request, Response } from "express";
import { authService } from "../../services/auth.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const adminAuthController = {
  async login(req: Request, res: Response) {
    const { username, password } = req.body;
    const result = await authService.adminLogin(username, password);
    return ApiResponse.success(res, result);
  },

  async getMe(req: Request, res: Response) {
    const user = req.user;
    return ApiResponse.success(res, user);
  },
};

export default adminAuthController;
