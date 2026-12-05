import { Request, Response } from "express";
import { userService } from "../../services/user.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const adminUserController = {
  async getUsers(req: Request, res: Response) {
    const {
      page,
      limit,
      search,
      q,
      status,
      isActive,
      role,
      fromDate,
      toDate,
      sortBy,
      sortOrder,
    } = req.query as Record<string, string | undefined>;

    const result = await userService.getUsers({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search: search || q,
      status,
      isActive,
      role,
      fromDate,
      toDate,
      sortBy,
      sortOrder,
    });

    return ApiResponse.success(res, result.users, {
      meta: {
        pagination: result.pagination,
        stats: result.stats,
      },
    });
  },

  async getUserStats(_req: Request, res: Response) {
    const stats = await userService.getUserStats();
    return ApiResponse.success(res, stats);
  },

  async getUserById(req: Request, res: Response) {
    const id = req.params.id as string;
    const user = await userService.getUserById(id);
    return ApiResponse.success(res, user);
  },

  async createUser(req: Request, res: Response) {
    const created = await userService.createUser(req.body);
    return ApiResponse.created(res, created, {
      message: "Customer created successfully.",
    });
  },

  async updateUser(req: Request, res: Response) {
    const id = req.params.id as string;
    const updated = await userService.updateUserById(id, req.body);
    return ApiResponse.success(res, updated, {
      message: "Customer updated successfully.",
    });
  },

  async toggleUserStatus(req: Request, res: Response) {
    const id = req.params.id as string;
    const { isActive } = req.body as { isActive?: boolean };
    const updated = await userService.toggleUserStatus(id, isActive);
    return ApiResponse.success(res, updated, {
      message: `Customer ${updated.isActive ? "activated" : "deactivated"} successfully.`,
    });
  },

  async deleteUser(req: Request, res: Response) {
    const id = req.params.id as string;
    const deleted = await userService.deleteUserById(id);
    return ApiResponse.success(res, deleted, {
      message: "Customer deleted successfully.",
    });
  },
};

export default adminUserController;
