import { Request, Response } from "express";
import { UsersService, usersService } from "./users.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { UpdateUserProfileDto, RegisterUserDto } from "./users.dto.js";
import { UnauthorizedError } from "../../errors/unauthorizedError.js";

export class UsersController {
  constructor(private readonly service: UsersService = usersService) {}

  public getMyProfile = async (req: Request, res: Response): Promise<Response> => {
    if (!req.user || !req.user.id) {
      throw new UnauthorizedError("Authentication required to access profile");
    }
    const profile = await this.service.getProfile(req.user.id);
    return ApiResponse.success(res, profile);
  };

  public updateMyProfile = async (req: Request, res: Response): Promise<Response> => {
    if (!req.user || !req.user.id) {
      throw new UnauthorizedError("Authentication required to update profile");
    }
    const dto: UpdateUserProfileDto = req.body;
    const updated = await this.service.updateProfile(req.user.id, dto);
    return ApiResponse.success(res, updated, { message: "Profile updated successfully" });
  };

  public registerUser = async (req: Request, res: Response): Promise<Response> => {
    const dto: RegisterUserDto = req.body;
    const user = await this.service.registerOrFindUser(dto);
    return ApiResponse.created(res, user, { message: "User registered successfully" });
  };

  public getAllUsers = async (_req: Request, res: Response): Promise<Response> => {
    const users = await this.service.getAllUsers();
    return ApiResponse.success(res, users);
  };
}

export const usersController = new UsersController();
