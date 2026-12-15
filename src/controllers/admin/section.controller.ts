import { Request, Response } from "express";
import { sectionService } from "../../services/section.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const adminSectionController = {
  async getSections(req: Request, res: Response) {
    const { platform, sectionType, search, q, page, limit } = req.query as Record<
      string,
      string | undefined
    >;

    const result = await sectionService.getPaginatedSections(
      {
        platform,
        sectionType,
        search: search || q,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      },
      false
    );

    return ApiResponse.success(res, result.sections, {
      meta: {
        pagination: result.pagination,
        stats: result.stats,
      },
    });
  },

  async getSectionStats(_req: Request, res: Response) {
    const stats = await sectionService.getStats();
    return ApiResponse.success(res, stats);
  },

  async createSection(req: Request, res: Response) {
    const created = await sectionService.createSection(req.body);
    return ApiResponse.created(res, created, {
      message: "Dynamic section created successfully.",
    });
  },

  async updateSection(req: Request, res: Response) {
    const id = req.params.id as string;
    const updated = await sectionService.updateSection(id, req.body);
    return ApiResponse.success(res, updated, {
      message: "Dynamic section updated successfully.",
    });
  },

  async toggleSection(req: Request, res: Response) {
    const id = req.params.id as string;
    const updated = await sectionService.toggleSectionStatus(id);
    return ApiResponse.success(res, updated, {
      message: "Section visibility updated.",
    });
  },

  async deleteSection(req: Request, res: Response) {
    const id = req.params.id as string;
    await sectionService.deleteSection(id);
    return ApiResponse.success(res, { id }, {
      message: "Dynamic section deleted.",
    });
  },
};

export default adminSectionController;
