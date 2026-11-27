import { Request, Response } from "express";
import { bannerService } from "./banners.service.js";
import { uploadService } from "../upload/upload.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import logger from "../../utils/logger.js";

export class BannersController {
  public getAllBanners = async (req: Request, res: Response): Promise<Response> => {
    const { platform, screen, isActive, search, page: pageQuery, limit: limitQuery, all: allQuery } = req.query;

    const page = Math.max(1, parseInt(pageQuery as string, 10) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(limitQuery as string, 10) || 10));
    const all = allQuery === "true";

    const result = await bannerService.getAllBanners({
      platform: typeof platform === "string" ? platform : undefined,
      screen: typeof screen === "string" ? screen : undefined,
      isActive: isActive !== undefined ? isActive === "true" : undefined,
      search: typeof search === "string" ? search : undefined,
      page,
      limit,
      all,
    });

    return ApiResponse.success(res, result.banners, {
      message: "Banners retrieved successfully",
      count: result.banners.length,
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

  public getActiveBanners = async (req: Request, res: Response): Promise<Response> => {
    const { platform, screen } = req.query;
    const banners = await bannerService.getActiveBanners(
      typeof platform === "string" ? platform : undefined,
      typeof screen === "string" ? screen : undefined
    );
    return ApiResponse.success(res, banners, { message: "Active banners retrieved" });
  };

  public getBannerById = async (req: Request, res: Response): Promise<Response> => {
    const id = String(req.params.id);
    const banner = await bannerService.getBannerById(id);
    return ApiResponse.success(res, banner);
  };

  public createBanner = async (req: Request, res: Response): Promise<Response> => {
    // 1. Multiple binary files via multipart/form-data
    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length > 1) {
      const platform = req.body.platform || "web";
      const screen = req.body.screen || (platform === "mobile" ? "mobile_home" : "web_hero");
      const buttonText = req.body.buttonText || "Book Now";
      const linkUrl = req.body.linkUrl || "/#services";

      const createdList = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const uploadRes = await uploadService.uploadImageBuffer(f.buffer, "vaishnavi-beauty/banners");
        const cleanName = f.originalname
          .replace(/\.[^/.]+$/, "")
          .replace(/[-_]/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());

        const banner = await bannerService.createBanner({
          title: cleanName || `Banner ${i + 1}`,
          imageUrl: uploadRes.secureUrl,
          buttonText,
          linkUrl,
          platform,
          screen,
          placement: screen,
          displayOrder: i + 1,
          isActive: true,
        });
        createdList.push(banner);
      }

      logger.info(`☁️ ${createdList.length} banners uploaded to Cloudinary via FormData`);
      return ApiResponse.created(res, createdList, {
        message: `${createdList.length} banners created successfully`,
      });
    }

    // 2. Single binary file via multipart/form-data (field name "image" or "file")
    let imageUrl = req.body.imageUrl;
    const singleFile = req.file || (files.length === 1 ? files[0] : undefined);
    if (singleFile) {
      const uploadRes = await uploadService.uploadImageBuffer(singleFile.buffer, "vaishnavi-beauty/banners");
      imageUrl = uploadRes.secureUrl;
      logger.info(`☁️ Banner binary uploaded directly to Cloudinary: ${imageUrl}`);
    }

    if (Array.isArray(req.body)) {
      const banners = await bannerService.createManyBanners(req.body);
      return ApiResponse.created(res, banners, {
        message: `${banners.length} banners created successfully`,
      });
    }

    const payload = {
      ...req.body,
      ...(imageUrl ? { imageUrl } : {}),
      ...(req.body.displayOrder !== undefined ? { displayOrder: Number(req.body.displayOrder) } : {}),
      ...(req.body.isActive !== undefined ? { isActive: String(req.body.isActive) === "true" } : {}),
    };

    const banner = await bannerService.createBanner(payload);
    return ApiResponse.created(res, banner, { message: "Banner created successfully" });
  };

  public updateBanner = async (req: Request, res: Response): Promise<Response> => {
    const id = String(req.params.id);
    let imageUrl = req.body.imageUrl;

    const singleFile = req.file || (Array.isArray(req.files) && req.files.length > 0 ? req.files[0] : undefined);
    if (singleFile) {
      const uploadRes = await uploadService.uploadImageBuffer(singleFile.buffer, "vaishnavi-beauty/banners");
      imageUrl = uploadRes.secureUrl;
      logger.info(`☁️ Banner binary update uploaded directly to Cloudinary: ${imageUrl}`);
    }

    const payload = {
      ...req.body,
      ...(imageUrl ? { imageUrl } : {}),
      ...(req.body.displayOrder !== undefined ? { displayOrder: Number(req.body.displayOrder) } : {}),
      ...(req.body.isActive !== undefined ? { isActive: String(req.body.isActive) === "true" } : {}),
    };

    const banner = await bannerService.updateBanner(id, payload);
    return ApiResponse.success(res, banner, { message: "Banner updated successfully" });
  };

  public deleteBanner = async (req: Request, res: Response): Promise<Response> => {
    const id = String(req.params.id);
    await bannerService.deleteBanner(id);
    return ApiResponse.success(res, { deleted: true, id }, { message: "Banner deleted successfully" });
  };
}

export const bannersController = new BannersController();
