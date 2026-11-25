import { Request, Response } from "express";
import { authService } from "./auth.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { AdminLoginDto, UserLoginDto } from "./auth.dto.js";

export class AuthController {
  public adminLogin = async (req: Request, res: Response): Promise<Response> => {
    const dto: AdminLoginDto = req.body;
    const result = await authService.adminLogin(dto);
    return ApiResponse.success(res, result, { message: "Admin authenticated successfully" });
  };

  public userLogin = async (req: Request, res: Response): Promise<Response> => {
    const dto: UserLoginDto = req.body;
    const result = await authService.userLogin(dto);
    return ApiResponse.success(res, result, { message: "User authenticated successfully" });
  };

  public getMe = async (req: Request, res: Response): Promise<Response> => {
    return ApiResponse.success(res, req.user, { message: "Profile retrieved successfully" });
  };
}

export const authController = new AuthController();
