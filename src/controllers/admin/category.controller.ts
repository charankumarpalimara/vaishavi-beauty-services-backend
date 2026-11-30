import { Request, Response } from "express";
import { categoryService } from "../../services/category.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { HttpStatus } from "../../constants/httpStatusCodes.js";

export const adminCategoryController = {
  async getCategories(_req: Request, res: Response) {
    const categories = await categoryService.getCategories();
    return ApiResponse.success(res, categories);
  },

  async createCategory(req: Request, res: Response) {
    const data = req.body;
    const imageUrl = (req as any).cloudinaryUrl || data.imageUrl || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80";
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
    if ((req as any).cloudinaryUrl) updates.imageUrl = (req as any).cloudinaryUrl;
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
