import { Request, Response } from "express";
import { serviceService } from "../../services/service.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { HttpStatus } from "../../constants/httpStatusCodes.js";

export const adminServiceController = {
  async getServices(req: Request, res: Response) {
    const { category, search } = req.query as Record<string, string>;
    const services = await serviceService.getServices({ category, search });
    return ApiResponse.success(res, services);
  },

  async getServiceStats(_req: Request, res: Response) {
    const stats = await serviceService.getStats();
    return ApiResponse.success(res, stats);
  },

  async createService(req: Request, res: Response) {
    const data = req.body;
    const imageUrl = (req as any).cloudinaryUrl || data.image || "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80";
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
    if ((req as any).cloudinaryUrl) updates.image = (req as any).cloudinaryUrl;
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
