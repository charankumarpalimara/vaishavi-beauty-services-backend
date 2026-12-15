import { Request, Response } from "express";
import { serviceService } from "../../services/service.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { HttpStatus } from "../../constants/httpStatusCodes.js";

export const adminServiceController = {
  async getServices(req: Request, res: Response) {
    const { category, search, q, isActive, page, limit } = req.query as Record<
      string,
      string | undefined
    >;

    const result = await serviceService.getPaginatedServices(
      {
        category,
        search: search || q,
        isActive,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      },
      false
    );

    return ApiResponse.success(res, result.services, {
      meta: {
        pagination: result.pagination,
        stats: result.stats,
      },
    });
  },

  async getServiceStats(_req: Request, res: Response) {
    const stats = await serviceService.getStats();
    return ApiResponse.success(res, stats);
  },

  async createService(req: Request, res: Response) {
    const data = req.body;
    const imageUrl = data.imageUrl || data.image || "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80";
    const service = await serviceService.createService({ ...data, image: imageUrl });
    return ApiResponse.success(res, service, {
      statusCode: HttpStatus.CREATED,
      message: "Service created successfully",
    });
  },

  async updateService(req: Request, res: Response) {
    const id = req.params.id as string;
    const data = req.body;
    const updates: Record<string, unknown> = { ...data };
    if (data.imageUrl) updates.image = data.imageUrl;
    const updated = await serviceService.updateService(id, updates);
    return ApiResponse.success(res, updated, { message: "Service updated successfully" });
  },

  async updatePrice(req: Request, res: Response) {
    const id = req.params.id as string;
    const { price } = req.body;
    const updated = await serviceService.updatePrice(id, Number(price));
    return ApiResponse.success(res, updated, { message: "Price updated successfully" });
  },

  async deleteService(req: Request, res: Response) {
    const id = req.params.id as string;
    const result = await serviceService.deleteService(id);
    return ApiResponse.success(res, result, { message: "Service deleted successfully" });
  },
};

export default adminServiceController;
