import { Request, Response } from "express";
import { bannerService } from "../../services/banner.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { HttpStatus } from "../../constants/httpStatusCodes.js";

export const adminBannerController = {
  async getBanners(req: Request, res: Response) {
    const { platform, screen, isActive, search, q, page, limit } = req.query as Record<
      string,
      string | undefined
    >;

    const result = await bannerService.getPaginatedBanners(
      {
        platform,
        screen,
        isActive,
        search: search || q,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      },
      false
    );

    return ApiResponse.success(res, result.banners, {
      meta: {
        pagination: result.pagination,
        stats: result.stats,
      },
    });
  },

  async createBanner(req: Request, res: Response) {
    const data = req.body;
    const imageUrl = data.imageUrl || "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80";
    const banner = await bannerService.createBanner({ ...data, imageUrl });
    return ApiResponse.success(res, banner, {
      statusCode: HttpStatus.CREATED,
      message: "Banner created successfully",
    });
  },

  async updateBanner(req: Request, res: Response) {
    const id = req.params.id as string;
    const data = req.body;
    const updates: Record<string, unknown> = { ...data };
    if (data.imageUrl) updates.imageUrl = data.imageUrl;
    const updated = await bannerService.updateBanner(id, updates);
    return ApiResponse.success(res, updated, { message: "Banner updated successfully" });
  },

  async deleteBanner(req: Request, res: Response) {
    const id = req.params.id as string;
    const result = await bannerService.deleteBanner(id);
    return ApiResponse.success(res, result, { message: "Banner deleted successfully" });
  },
};

export default adminBannerController;
