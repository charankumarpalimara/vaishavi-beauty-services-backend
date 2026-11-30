import { Request, Response } from "express";
import { bannerService } from "../../services/banner.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { HttpStatus } from "../../constants/httpStatusCodes.js";

export const adminBannerController = {
  async getBanners(req: Request, res: Response) {
    const { platform, screen } = req.query as Record<string, string>;
    const banners = await bannerService.getBanners({ platform, screen });
    return ApiResponse.success(res, banners);
  },

  async createBanner(req: Request, res: Response) {
    const data = req.body;
    const imageUrl = (req as any).cloudinaryUrl || data.imageUrl || "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80";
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
    if ((req as any).cloudinaryUrl) updates.imageUrl = (req as any).cloudinaryUrl;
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
