import { Request, Response } from "express";
import { bannerService } from "../../services/banner.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const userBannerController = {
  async getBanners(req: Request, res: Response) {
    const { platform, screen } = req.query as Record<string, string>;
    const banners = await bannerService.getBanners({ platform, screen }, true);
    return ApiResponse.success(res, banners);
  },
};

export default userBannerController;
