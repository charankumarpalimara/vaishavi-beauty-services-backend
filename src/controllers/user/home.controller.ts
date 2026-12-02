import { Request, Response } from "express";
import { bannerService } from "../../services/banner.service.js";
import { categoryService } from "../../services/category.service.js";
import { serviceService } from "../../services/service.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const userHomeController = {
    async getHomeData(req: Request, res: Response) {
        const {
            platform = "mobile",
            screen = "mobile_home",
            category = "",
            search = "",
            limit,
        } = req.query as Record<string, string>;

        const [banners, categories, services] = await Promise.all([
            bannerService.getBanners({ platform, screen }, true),
            categoryService.getCategories(true),
            serviceService.getServices(
                {
                    category,
                    search,
                    limit: limit ? Number(limit) : undefined,
                },
                true
            ),
        ]);

        return ApiResponse.success(res, {
            banners,
            categories,
            services,
        });
    },
};

export default userHomeController;
