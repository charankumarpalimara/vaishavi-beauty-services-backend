import { BannerModel, IBanner } from "../models/index.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { NotFoundError } from "../errors/notFoundError.js";

export interface BannerFilter {
  platform?: string;
  screen?: string;
}

export class BannerService {
  // 1. Get banners (filtered by platform/screen and active status)
  async getBanners(filter: BannerFilter = {}, activeOnly: boolean = false) {
    ensureDatabaseConnected();
    const { platform, screen } = filter;

    const query: Record<string, unknown> = {};
    if (activeOnly) query.isActive = true;
    if (platform) query.platform = platform;
    if (screen) query.screen = screen;
    return BannerModel.find(query).sort({ displayOrder: 1 }).lean();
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
