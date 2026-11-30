import { Request, Response } from "express";
import { serviceService } from "../../services/service.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const userServiceController = {
  async getServices(req: Request, res: Response) {
    const { category, search, limit } = req.query as Record<string, string>;
    const services = await serviceService.getServices(
      { category, search, limit: limit ? Number(limit) : undefined },
      true
    );
    return ApiResponse.success(res, services);
  },

  async getServiceById(req: Request, res: Response) {
    const id = req.params.id as string;
    const service = await serviceService.getServiceById(id);
    return ApiResponse.success(res, service);
  },
};

export default userServiceController;
