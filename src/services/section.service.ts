import { SectionModel, ISection } from "../models/Section.model.js";
import { ServiceModel, IService } from "../models/index.js";
import { NotFoundError } from "../errors/notFoundError.js";
import { BadRequestError } from "../errors/badRequestError.js";

export interface SectionFilters {
  platform?: string;
  sectionType?: string;
  search?: string;
  page?: number;
  limit?: number;
  servicesPage?: number;
  servicesLimit?: number;
}

export const sectionService = {
  buildQuery(filters: SectionFilters = {}, activeOnly = false) {
    const query: Record<string, unknown> = {};

    if (activeOnly) {
      query.isActive = true;
    }
    if (filters.platform && filters.platform !== "all") {
      if (filters.platform === "web" || filters.platform === "mobile") {
        query.platform = { $in: [filters.platform, "both"] };
      } else {
        query.platform = filters.platform;
      }
    }
    if (filters.sectionType && filters.sectionType !== "all") {
      query.sectionType = filters.sectionType;
    }
    if (filters.search?.trim()) {
      const regex = new RegExp(filters.search.trim(), "i");
      query.$or = [
        { title: regex },
        { key: regex },
        { subtitle: regex },
        { description: regex },
      ];
    }

    return query;
  },

  async getSections(filters: SectionFilters = {}, activeOnly = false) {
    const query = this.buildQuery(filters, activeOnly);
    const servicesPage = Math.max(1, Number(filters.servicesPage) || 1);
    const servicesLimit =
      filters.servicesLimit !== undefined
        ? Math.max(0, Number(filters.servicesLimit))
        : 10;

    const sections = await SectionModel.find(query)
      .sort({ priority: 1, displayOrder: 1, createdAt: -1 })
      .lean();

    const allServiceIds = Array.from(
      new Set(
        sections.flatMap((sec) =>
          Array.isArray(sec.serviceIds) ? sec.serviceIds : []
        )
      )
    );

    const serviceQuery: Record<string, unknown> = { id: { $in: allServiceIds } };
    if (activeOnly) {
      serviceQuery.isActive = { $ne: false };
    }

    const matchedServices =
      allServiceIds.length > 0
        ? await ServiceModel.find(serviceQuery).lean<IService[]>()
        : [];
    const serviceMap = new Map<string, IService>(
      matchedServices.map((srv) => [srv.id, srv])
    );

    return sections.map((sec) => {
      const orderedMatched = Array.isArray(sec.serviceIds)
        ? sec.serviceIds
            .map((id: string) => serviceMap.get(id))
            .filter((srv: IService | undefined): srv is IService => Boolean(srv))
        : [];

      const total = orderedMatched.length;
      const effectiveLimit = servicesLimit > 0 ? servicesLimit : total || 1;
      const totalPages =
        servicesLimit > 0 ? Math.max(1, Math.ceil(total / servicesLimit)) : 1;
      const pagedServices =
        servicesLimit > 0
          ? orderedMatched.slice(
              (servicesPage - 1) * servicesLimit,
              servicesPage * servicesLimit
            )
          : orderedMatched;

      return {
        ...sec,
        services: pagedServices,
        servicesPagination: {
          page: servicesLimit > 0 ? servicesPage : 1,
          limit: effectiveLimit,
          total,
          totalPages,
          hasNextPage: servicesLimit > 0 ? servicesPage < totalPages : false,
          hasPrevPage: servicesLimit > 0 ? servicesPage > 1 : false,
        },
      };
    });
  },

  async getSectionServices(
    idOrKey: string,
    opts: { page?: number; limit?: number; all?: boolean } = {},
    activeOnly = true
  ) {
    const query: Record<string, unknown> = {
      $or: [{ id: idOrKey }, { key: idOrKey }],
    };
    if (activeOnly) {
      query.isActive = true;
    }

    const section = await SectionModel.findOne(query).lean();
    if (!section) {
      throw new NotFoundError("Dynamic section not found.");
    }

    const serviceIds: string[] = Array.isArray(section.serviceIds)
      ? section.serviceIds
      : [];

    if (serviceIds.length === 0) {
      return {
        services: [],
        pagination: {
          page: 1,
          limit: opts.limit || 10,
          total: 0,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };
    }

    const serviceQuery: Record<string, unknown> = { id: { $in: serviceIds } };
    if (activeOnly) {
      serviceQuery.isActive = { $ne: false };
    }

    const matchedServices = await ServiceModel.find(serviceQuery).lean<IService[]>();
    const serviceMap = new Map<string, IService>(
      matchedServices.map((srv) => [srv.id, srv])
    );

    const orderedMatched = serviceIds
      .map((id) => serviceMap.get(id))
      .filter((srv): srv is IService => Boolean(srv));

    const total = orderedMatched.length;
    if (opts.all) {
      return {
        services: orderedMatched,
        pagination: {
          page: 1,
          limit: total || 1,
          total,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };
    }

    const page = Math.max(1, Number(opts.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(opts.limit) || 10));
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const pagedServices = orderedMatched.slice((page - 1) * limit, page * limit);

    return {
      services: pagedServices,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  },

  async getStats() {
    const allSections = await SectionModel.find(
      {},
      { isActive: 1, platform: 1 }
    ).lean();

    return {
      total: allSections.length,
      active: allSections.filter((s) => s.isActive).length,
      web: allSections.filter(
        (s) => s.platform === "web" || s.platform === "both"
      ).length,
      mobile: allSections.filter(
        (s) => s.platform === "mobile" || s.platform === "both"
      ).length,
    };
  },

  async getPaginatedSections(filters: SectionFilters = {}, activeOnly = false) {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 9));
    const skip = (page - 1) * limit;
    const query = this.buildQuery(filters, activeOnly);

    const [sections, total, stats] = await Promise.all([
      SectionModel.find(query)
        .sort({ priority: 1, displayOrder: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      SectionModel.countDocuments(query),
      this.getStats(),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      sections,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      stats,
    };
  },

  async createSection(data: Partial<ISection>) {
    if (!data.title?.trim()) {
      throw new BadRequestError("Section title is required.");
    }

    const slugBase = (data.key || data.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const section = await SectionModel.create({
      id: data.id || `sec-${Date.now()}`,
      key: slugBase || `section-${Date.now()}`,
      title: data.title.trim(),
      subtitle: data.subtitle?.trim() || "",
      badge: data.badge?.trim() || "",
      description: data.description?.trim() || "",
      sectionType: data.sectionType || "custom",
      platform: data.platform || "web",
      imageUrl: data.imageUrl?.trim() || "",
      ctaText: data.ctaText?.trim() || "",
      ctaLink: data.ctaLink?.trim() || "",
      serviceIds: Array.isArray(data.serviceIds) ? data.serviceIds : [],
      items: Array.isArray(data.items) ? data.items : [],
      priority: typeof data.priority === "number" ? data.priority : 1,
      displayOrder: typeof data.displayOrder === "number" ? data.displayOrder : 0,
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
    });

    return section.toJSON();
  },

  async updateSection(id: string, data: Partial<ISection>) {
    const existing = await SectionModel.findOne({ id });
    if (!existing) {
      throw new NotFoundError("Dynamic section not found.");
    }

    const updatePayload: Partial<ISection> = {};
    if (data.key !== undefined) updatePayload.key = data.key.trim();
    if (data.title !== undefined) updatePayload.title = data.title.trim();
    if (data.subtitle !== undefined) updatePayload.subtitle = data.subtitle.trim();
    if (data.badge !== undefined) updatePayload.badge = data.badge.trim();
    if (data.description !== undefined) updatePayload.description = data.description.trim();
    if (data.sectionType !== undefined) updatePayload.sectionType = data.sectionType;
    if (data.platform !== undefined) updatePayload.platform = data.platform;
    if (data.imageUrl !== undefined) updatePayload.imageUrl = data.imageUrl.trim();
    if (data.ctaText !== undefined) updatePayload.ctaText = data.ctaText.trim();
    if (data.ctaLink !== undefined) updatePayload.ctaLink = data.ctaLink.trim();
    if (Array.isArray(data.serviceIds)) updatePayload.serviceIds = data.serviceIds;
    if (Array.isArray(data.items)) updatePayload.items = data.items;
    if (typeof data.priority === "number") updatePayload.priority = data.priority;
    if (typeof data.displayOrder === "number") updatePayload.displayOrder = data.displayOrder;
    if (data.isActive !== undefined) updatePayload.isActive = Boolean(data.isActive);

    const updated = await SectionModel.findOneAndUpdate(
      { id },
      { $set: updatePayload },
      { new: true }
    );
    return updated?.toJSON();
  },

  async toggleSectionStatus(id: string) {
    const existing = await SectionModel.findOne({ id });
    if (!existing) {
      throw new NotFoundError("Dynamic section not found.");
    }
    existing.isActive = !existing.isActive;
    await existing.save();
    return existing.toJSON();
  },

  async deleteSection(id: string) {
    const deleted = await SectionModel.findOneAndDelete({ id });
    if (!deleted) {
      throw new NotFoundError("Dynamic section not found.");
    }
    return { id };
  },
};

export default sectionService;
