import { Request, Response } from "express";
import { CategoriesService, categoriesService } from "./categories.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { CreateCategoryDto, UpdateCategoryDto } from "./categories.dto.js";

export class CategoriesController {
  constructor(private readonly service: CategoriesService = categoriesService) {}

  public getAllCategories = async (req: Request, res: Response): Promise<Response> => {
    const activeOnly = req.query.all !== "true";
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit as string, 10) || 10));

    const result = await this.service.getPaginatedCategories(activeOnly, { page, limit });

    return ApiResponse.success(res, result.items, {
      count: result.items.length,
      meta: {
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
          hasNextPage: result.hasNextPage,
          hasPrevPage: result.hasPrevPage,
        },
        stats: result.stats,
      },
    });
  };

  public getCategoryById = async (req: Request, res: Response): Promise<Response> => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const category = await this.service.getCategoryById(id);
    return ApiResponse.success(res, category);
  };

  public createCategory = async (req: Request, res: Response): Promise<Response> => {
    const dto: CreateCategoryDto = req.body;
    const newCategory = await this.service.createCategory(dto);
    return ApiResponse.created(res, newCategory);
  };

  public updateCategory = async (req: Request, res: Response): Promise<Response> => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const dto: UpdateCategoryDto = req.body;
    const updated = await this.service.updateCategory(id, dto);
    return ApiResponse.success(res, updated);
  };

  public deleteCategory = async (req: Request, res: Response): Promise<Response> => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    await this.service.deleteCategory(id);
    return ApiResponse.success(res, { deleted: true, id }, { message: "Category deleted successfully" });
  };
}

export const categoriesController = new CategoriesController();
