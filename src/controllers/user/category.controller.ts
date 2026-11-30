import { Request, Response } from "express";
import { categoryService } from "../../services/category.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const userCategoryController = {
  async getCategories(_req: Request, res: Response) {
    const categories = await categoryService.getCategories(true);
    return ApiResponse.success(res, categories);
  },

  async getCategoryById(req: Request, res: Response) {
    const id = req.params.id as string;
    const cat = await categoryService.getCategoryById(id);
    return ApiResponse.success(res, cat);
  },
};

export default userCategoryController;
