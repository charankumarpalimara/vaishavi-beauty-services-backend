import { BannerModel, IBanner } from "../models/index.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { NotFoundError } from "../errors/notFoundError.js";

export interface BannerFilter {
  platform?: string;
  screen?: string;
  isActive?: boolean | string;
  search?: string;
  page?: number;
  limit?: number;
}

export class BannerService {
  private buildQuery(filter: BannerFilter = {}, activeOnly: boolean = false) {
    const { platform, screen, isActive, search } = filter;

    const query: Record<string, unknown> = {};
    if (activeOnly) {
      query.isActive = true;
    } else if (isActive !== undefined && isActive !== "" && isActive !== "all") {
      query.isActive = isActive === true || isActive === "true";
    }

    if (platform && platform !== "all") query.platform = platform;
    if (screen && screen !== "all") query.screen = screen;

    if (search?.trim()) {
      const trimmed = search.trim();
      query.$or = [
        { title: { $regex: trimmed, $options: "i" } },
        { subtitle: { $regex: trimmed, $options: "i" } },
        { badge: { $regex: trimmed, $options: "i" } },
        { discountText: { $regex: trimmed, $options: "i" } },
      ];
    }

    return query;
  }

  // 1. Get banners (filtered by platform/screen and active status)
  async getBanners(filter: BannerFilter = {}, activeOnly: boolean = false) {
    ensureDatabaseConnected();
    const query = this.buildQuery(filter, activeOnly);
    return BannerModel.find(query).sort({ displayOrder: 1 }).lean();
  }

  // 1b. Get banner statistics (admin)
  async getStats() {
    ensureDatabaseConnected();
    const allBanners = await BannerModel.find(
      {},
      { isActive: 1, platform: 1, screen: 1 }
    ).lean();

    return {
      total: allBanners.length,
      active: allBanners.filter((b) => b.isActive !== false).length,
      webHeroCount: allBanners.filter((b) => b.platform === "web").length,
      mobileCount: allBanners.filter((b) => b.platform === "mobile").length,
      mobileHomeCount: allBanners.filter((b) => b.screen === "mobile_home").length,
      mobileAuthCount: allBanners.filter((b) => b.screen === "mobile_auth").length,
    };
  }

  // 1c. Get paginated banners with stats (admin)
  async getPaginatedBanners(filter: BannerFilter = {}, activeOnly: boolean = false) {
    ensureDatabaseConnected();
    const page = Math.max(1, Number(filter.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filter.limit) || 8));
    const skip = (page - 1) * limit;
    const query = this.buildQuery(filter, activeOnly);

    const [banners, total, stats] = await Promise.all([
      BannerModel.find(query)
        .sort({ displayOrder: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      BannerModel.countDocuments(query),
      this.getStats(),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      banners,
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
  }

  // 2. Create banner (admin)
  async createBanner(data: Partial<IBanner>) {
    ensureDatabaseConnected();
    const newBanner: IBanner = {
      id: data.id || `banner-${Date.now()}`,
      title: data.title || "Special Offer",
      subtitle: data.subtitle || "",
      badge: data.badge,
      discountText: data.discountText,
      imageUrl: data.imageUrl || "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80",
      linkUrl: data.linkUrl || "/#services",
      buttonText: data.buttonText || "Book Now",
      platform: data.platform || "web",
      screen: data.screen || "web_hero",
      placement: data.placement || "hero",
      displayOrder: data.displayOrder ? Number(data.displayOrder) : 0,
      isActive: true,
    };

    const created = await BannerModel.create(newBanner);
    return created.toJSON();
  }

  // 3. Update banner (admin)
  async updateBanner(id: string, updates: Record<string, unknown>) {
    ensureDatabaseConnected();
    if (updates.displayOrder !== undefined) updates.displayOrder = Number(updates.displayOrder);

    const updated = await BannerModel.findOneAndUpdate({ id }, updates, { new: true }).lean();
    if (!updated) throw new NotFoundError("Banner not found");
    return updated;
  }

  // 4. Delete banner (admin)
  async deleteBanner(id: string) {
    ensureDatabaseConnected();
    await BannerModel.deleteOne({ id });
    return { deleted: true, id };
  }
}

export const bannerService = new BannerService();
