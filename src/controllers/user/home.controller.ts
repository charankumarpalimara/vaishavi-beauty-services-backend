import { Request, Response } from "express";
import { bannerService } from "../../services/banner.service.js";
import { categoryService } from "../../services/category.service.js";
import { serviceService } from "../../services/service.service.js";
import { sectionService } from "../../services/section.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const userHomeController = {
    async getHomeData(req: Request, res: Response) {
        const {
            platform = "mobile",
            screen = "mobile_home",
            category = "",
            search = "",
            page,
            limit,
            servicesPage,
            servicesLimit,
            sectionServicesPage,
            sectionServicesLimit,
        } = req.query as Record<string, string | undefined>;

        const resolvedSectionPage = sectionServicesPage || servicesPage;
        const resolvedSectionLimit = sectionServicesLimit ?? servicesLimit;

        const [banners, categories, services, sections] = await Promise.all([
            bannerService.getBanners({ platform, screen }, true),
            categoryService.getCategories(true),
            serviceService.getServices(
                {
                    category,
                    search,
                    page: page ? Number(page) : undefined,
                    limit: limit ? Number(limit) : undefined,
                },
                true
            ),
            sectionService.getSections(
                {
                    platform,
                    servicesPage: resolvedSectionPage ? Number(resolvedSectionPage) : 1,
                    servicesLimit: resolvedSectionLimit !== undefined ? Number(resolvedSectionLimit) : 10,
                },
                true
            ),
        ]);

        return ApiResponse.success(res, {
            banners,
            categories,
            services,
            sections,
        });
    },





    async getWebsiteHome(req: Request, res: Response) {
        const {
            platform = "web",
            screen = "web_hero",
            category = "",
            search = "",
            page,
            limit,
            servicesPage,
            servicesLimit,
            sectionServicesPage,
            sectionServicesLimit,
        } = req.query as Record<string, string | undefined>;

        const resolvedSectionPage = sectionServicesPage || servicesPage;
        const resolvedSectionLimit = sectionServicesLimit ?? servicesLimit;

        const [banners, categories, services, sections] = await Promise.all([
            bannerService.getBanners({ platform, screen }, true),
            categoryService.getCategories(true),
            serviceService.getServices(
                {
                    category,
                    search,
                    page: page ? Number(page) : undefined,
                    limit: limit ? Number(limit) : undefined,
                },
                true
            ),
            sectionService.getSections(
                {
                    platform,
                    servicesPage: resolvedSectionPage ? Number(resolvedSectionPage) : 1,
                    servicesLimit: resolvedSectionLimit !== undefined ? Number(resolvedSectionLimit) : 10,
                },
                true
            ),
        ]);

        return ApiResponse.success(res, {
            banners,
            categories,
            services,
            sections,
        });
    },

    async getSectionServices(req: Request, res: Response) {
        const id = req.params.id as string;
        const { page, limit, all } = req.query as Record<string, string | undefined>;

        const result = await sectionService.getSectionServices(
            id,
            {
                page: page ? Number(page) : undefined,
                limit: limit ? Number(limit) : undefined,
                all: all === "true",
            },
            true
        );

        return ApiResponse.success(res, result.services, {
            meta: {
                pagination: result.pagination,
            },
        });
    },

};

export default userHomeController;
