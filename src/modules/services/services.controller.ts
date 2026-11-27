import { Request, Response } from "express";
import { ServicesService, servicesService } from "./services.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { FilterServicesDto, CreateServiceDto, UpdateServiceDto, UpdateServicePriceDto } from "./services.dto.js";

export class ServicesController {
  constructor(private readonly service: ServicesService = servicesService) {}

  // 👤 Public / User endpoint: Returns paginated services only (NO stats exposed)
  public getAllServices = async (req: Request, res: Response): Promise<Response> => {
    const filter: FilterServicesDto = {
      category: typeof req.query.category === "string" ? req.query.category : undefined,
      search: typeof req.query.search === "string" ? req.query.search : undefined,
    };

    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit as string, 10) || 10));

    const result = await this.service.getPaginatedServices(filter, { page, limit });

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
      },
    });
  };

  // 🔒 Admin-only endpoint: Returns paginated services WITH full business & catalog stats
  public getAdminServices = async (req: Request, res: Response): Promise<Response> => {
    let isActiveFilter: boolean | undefined = undefined;
    if (req.query.isActive !== undefined && req.query.isActive !== "" && req.query.isActive !== "all") {
      isActiveFilter = req.query.isActive === "true" || req.query.isActive === "active";
    }

    const filter: FilterServicesDto = {
      category: typeof req.query.category === "string" ? req.query.category : undefined,
      search: typeof req.query.search === "string" ? req.query.search : undefined,
      isActive: isActiveFilter,
    };

    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit as string, 10) || 10));

    const result = await this.service.getPaginatedServices(filter, { page, limit });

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

  // 🔒 Admin-only stats endpoint
  public getAdminStats = async (_req: Request, res: Response): Promise<Response> => {
    const stats = await this.service.getServiceStats();
    return ApiResponse.success(res, stats);
  };

  public getServiceById = async (req: Request, res: Response): Promise<Response> => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const service = await this.service.getServiceById(id);
    return ApiResponse.success(res, service);
  };

  public createService = async (req: Request, res: Response): Promise<Response> => {
    const dto: CreateServiceDto = req.body;
    const newService = await this.service.createService(dto);
    return ApiResponse.created(res, newService);
  };

  public updateService = async (req: Request, res: Response): Promise<Response> => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const dto: UpdateServiceDto = req.body;
    const updated = await this.service.updateService(id, dto);
    return ApiResponse.success(res, updated);
  };

  public updatePrice = async (req: Request, res: Response): Promise<Response> => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { price }: UpdateServicePriceDto = req.body;
    const updatedService = await this.service.updatePrice(id, price);
    return ApiResponse.success(res, updatedService);
  };

  public deleteService = async (req: Request, res: Response): Promise<Response> => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    await this.service.deleteService(id);
    return ApiResponse.success(res, { deleted: true, id }, { message: "Service deleted successfully" });
  };
}

export const servicesController = new ServicesController();
