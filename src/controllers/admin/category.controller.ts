import { Request, Response } from "express";
import { categoryService } from "../../services/category.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { HttpStatus } from "../../constants/httpStatusCodes.js";

export const adminCategoryController = {
  async getCategories(req: Request, res: Response) {
    const { page, limit, search, q, isActive, all } = req.query as Record<
      string,
      string | undefined
    >;

    const result = await categoryService.getPaginatedCategories({
      activeOnly: all === "false",
      search: search || q,
      isActive,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });

    return ApiResponse.success(res, result.categories, {
      meta: {
        pagination: result.pagination,
        stats: result.stats,
      },
    });
  },

  async createCategory(req: Request, res: Response) {
    const data = req.body;
    const imageUrl = data.imageUrl || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80";
    const category = await categoryService.createCategory({ ...data, imageUrl });
    return ApiResponse.success(res, category, {
      statusCode: HttpStatus.CREATED,
      message: "Category created successfully",
    });
  },

  async updateCategory(req: Request, res: Response) {
    const id = req.params.id as string;
    const data = req.body;
    const updates: Record<string, unknown> = { ...data };
    if (data.imageUrl) updates.imageUrl = data.imageUrl;
    const updated = await categoryService.updateCategory(id, updates);
    return ApiResponse.success(res, updated, { message: "Category updated successfully" });
  },

  async deleteCategory(req: Request, res: Response) {
    const id = req.params.id as string;
    const result = await categoryService.deleteCategory(id);
    return ApiResponse.success(res, result, { message: "Category deleted successfully" });
  },
};

export default adminCategoryController;
