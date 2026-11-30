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
};

export default userAuthController;
