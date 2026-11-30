import { Request, Response } from "express";
import { userService } from "../../services/user.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const adminUserController = {
  async getUsers(_req: Request, res: Response) {
    const users = await userService.getUsers();
    return ApiResponse.success(res, users);
  },

  async getUserById(req: Request, res: Response) {
    const id = req.params.id as string;
    const user = await userService.getUserById(id);
    return ApiResponse.success(res, user);
  },
};

export default adminUserController;
