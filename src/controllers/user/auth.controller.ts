import { Request, Response } from "express";
import { authService } from "../../services/auth.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { HttpStatus } from "../../constants/httpStatusCodes.js";

export const userAuthController = {
  async login(req: Request, res: Response) {
    const { phone, email, identifier, password } = req.body;
    const loginIdentifier = (email || phone || identifier || "").toString().trim();
    const result = await authService.userLogin(loginIdentifier, password);
    return ApiResponse.success(res, result);
  },

  async register(req: Request, res: Response) {
    const result = await authService.userRegister(req.body);
    return ApiResponse.success(res, result, {
      statusCode: HttpStatus.CREATED,
      message: "Customer account registered successfully.",
    });
  },

  async forgotPassword(req: Request, res: Response) {
    const { phone, email, identifier } = req.body;
    const loginIdentifier = (email || phone || identifier || "").toString().trim();
    const result = await authService.forgotPassword(loginIdentifier);
    return ApiResponse.success(res, result, {
      message: "Password reset OTP generated successfully.",
    });
  },

  async verifyResetOtp(req: Request, res: Response) {
    const { phone, email, identifier, otp } = req.body;
    const loginIdentifier = (email || phone || identifier || "").toString().trim();
    const result = await authService.verifyResetOtp(loginIdentifier, otp);
    return ApiResponse.success(res, result, {
      message: "OTP verified successfully.",
    });
  },

  async resetPassword(req: Request, res: Response) {
    const { phone, email, identifier, otp, newPassword, password } = req.body;
    const loginIdentifier = (email || phone || identifier || "").toString().trim();
    const result = await authService.resetPassword(
      loginIdentifier,
      otp,
      newPassword || password
    );
    return ApiResponse.success(res, result, {
      message: "Password has been reset successfully. You can now sign in.",
    });
  },
};

export default userAuthController;
