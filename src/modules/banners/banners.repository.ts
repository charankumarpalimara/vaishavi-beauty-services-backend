import { BannerEntity } from "./banners.entity.js";
import { BannerModel, BannerDocument } from "./banners.model.js";
import { isDatabaseConnected } from "../../config/database.js";
import { uploadService } from "../upload/upload.service.js";
import logger from "../../utils/logger.js";

const SEED_BANNERS: BannerEntity[] = [
  {
    id: "banner-web-1",
    title: "Wedding Season Bridal Glow",
    subtitle:
      "Signature HD Muhurtham Bridal Makeup & Saree Draping with Complimentary Hair Poola Jada",
    badge: "Grand Bridal Offer",
    discountText: "Save 30%",
    imageUrl:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
    linkUrl: "/#packages",
    buttonText: "Explore Packages",
    platform: "web",
    screen: "web_hero",
    placement: "web_hero",
    displayOrder: 1,
    isActive: true,
  },
  {
    id: "banner-web-2",
    title: "Flawless Saree Draping at Doorstep",
    subtitle:
      "Specialist Box Pleats, Mermaid & South Indian Bridal Silks styling by Vaishnavi in Hyderabad",
    badge: "Specialist Service",
    discountText: "Starts ₹399",
    imageUrl:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80",
    linkUrl: "/#saree",
    buttonText: "Book Draping",
    platform: "web",
    screen: "web_hero",
    placement: "web_hero",
    displayOrder: 2,
    isActive: true,
  },
  {
    id: "banner-mobile-1",
    title: "Party Ready Trio (Hair + Makeup + Saree)",
    subtitle:
      "Salon-grade transformation right at your doorstep in Bahadurpally, Pragathi Nagar & Miyapur",
    badge: "Trending on App",
    discountText: "Flat ₹2,799",
    imageUrl:
      "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80",
    linkUrl: "/services",
    buttonText: "Book Trio",
    platform: "mobile",
    screen: "mobile_home",
    placement: "mobile_home",
    displayOrder: 1,
    isActive: true,
  },
  {
    id: "banner-mobile-2",
    title: "Welcome to Vaishnavi Beauty",
    subtitle:
      "Sign in or register to unlock instant welcome perks, certified doorstep artists & quick appointments",
    badge: "Member Privilege",
    discountText: "₹200 Off First Booking",
    imageUrl:
      "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80",
    linkUrl: "/login",
    buttonText: "Sign In",
    platform: "mobile",
    screen: "mobile_auth",
    placement: "mobile_auth",
    displayOrder: 1,
    isActive: true,
  },
];

export interface BannerFilterParams {
  platform?: string;
  screen?: string;
  isActive?: boolean;
  search?: string;
}

export interface BannerPaginationParams {
  page?: number;
  limit?: number;
  all?: boolean;
}

export interface PaginatedBannersResult {
  items: BannerEntity[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  stats: {
    total: number;
    active: number;
    webHeroCount: number;
    mobileCount: number;
    mobileHomeCount: number;
    mobileAuthCount: number;
  };
}

export interface IBannerRepository {
  findAll(): Promise<BannerEntity[]>;
  findPaginated(filter?: BannerFilterParams, pagination?: BannerPaginationParams): Promise<PaginatedBannersResult>;
  findActive(platform?: string, screen?: string): Promise<BannerEntity[]>;
  findById(id: string): Promise<BannerEntity | null>;
  create(data: Omit<BannerEntity, "id"> & { id?: string }): Promise<BannerEntity>;
  createMany(items: (Omit<BannerEntity, "id"> & { id?: string })[]): Promise<BannerEntity[]>;
  update(id: string, data: Partial<BannerEntity>): Promise<BannerEntity | null>;
  delete(id: string): Promise<boolean>;
}

export class MongoBannerRepository implements IBannerRepository {
  private memoryCache: BannerEntity[] = [...SEED_BANNERS];
  private seeded = false;

  private async ensureSeeded(): Promise<void> {
    if (!isDatabaseConnected() || this.seeded) return;
    try {
      const count = await BannerModel.countDocuments();
      if (count === 0) {
        logger.info("🌸 Seeding initial platform-based promotional banners into MongoDB...");
        await BannerModel.insertMany(SEED_BANNERS);
        logger.info(`✨ Successfully seeded ${SEED_BANNERS.length} banners.`);
      }
      this.seeded = true;
    } catch {
      // ignore
    }
  }

  public async findAll(): Promise<BannerEntity[]> {
    if (isDatabaseConnected()) {
      try {
        await this.ensureSeeded();
        const docs = await BannerModel.find().sort({ displayOrder: 1, createdAt: -1 });
        return docs.map((d: BannerDocument) => d.toJSON() as BannerEntity);
      } catch {
        // fallback
      }
    }
    return [...this.memoryCache].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  public async findPaginated(
    filter: BannerFilterParams = {},
    pagination: BannerPaginationParams = {}
  ): Promise<PaginatedBannersResult> {
    const isAll = pagination.all === true;
    const page = Math.max(1, Number(pagination.page) || 1);
    const limit = isAll
      ? 1000
      : Math.max(1, Math.min(100, Number(pagination.limit) || 10));
    const skip = (page - 1) * limit;

    if (isDatabaseConnected()) {
      try {
        await this.ensureSeeded();

        const query: Record<string, unknown> = {};
        if (filter.platform && filter.platform !== "all") {
          query.platform = filter.platform;
        }
        if (filter.screen && filter.screen !== "all") {
          query.screen = filter.screen;
        }
        if (filter.isActive !== undefined) {
          query.isActive = filter.isActive;
        }
        if (filter.search && filter.search.trim()) {
          const s = filter.search.trim();
          const regex = new RegExp(s.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&"), "i");
          query.$or = [
            { title: regex },
            { subtitle: regex },
            { badge: regex },
            { discountText: regex },
            { buttonText: regex },
          ];
        }

        const [totalMatching, docs, allBannersForStats] = await Promise.all([
          BannerModel.countDocuments(query),
          BannerModel.find(query)
            .sort({ displayOrder: 1, createdAt: -1 })
            .skip(isAll ? 0 : skip)
            .limit(limit)
            .lean(),
          BannerModel.find({}, { platform: 1, screen: 1, isActive: 1 }).lean(),
        ]);

        const items = docs.map((d) => ({
          id: d.id,
          title: d.title,
          subtitle: d.subtitle,
          badge: d.badge,
          discountText: d.discountText,
          imageUrl: d.imageUrl,
          linkUrl: d.linkUrl,
          buttonText: d.buttonText,
          platform: d.platform,
          screen: d.screen,
          placement: d.placement,
          displayOrder: d.displayOrder,
          isActive: d.isActive,
          startDate: d.startDate,
          endDate: d.endDate,
          createdAt: d.createdAt,
          updatedAt: d.updatedAt,
        })) as BannerEntity[];

        const stats = {
          total: allBannersForStats.length,
          active: allBannersForStats.filter((b) => b.isActive).length,
          webHeroCount: allBannersForStats.filter((b) => b.platform === "web").length,
          mobileCount: allBannersForStats.filter((b) => b.platform === "mobile").length,
          mobileHomeCount: allBannersForStats.filter((b) => b.screen === "mobile_home").length,
          mobileAuthCount: allBannersForStats.filter((b) => b.screen === "mobile_auth").length,
        };

        const totalPages = isAll ? 1 : Math.ceil(totalMatching / limit) || 1;

        return {
          items,
          page,
          limit,
          total: totalMatching,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
          stats,
        };
      } catch (err) {
        logger.warn("Database error in banner findPaginated, falling back to memory:", err);
      }
    }

    // In-memory fallback
    let filtered = [...this.memoryCache];
    if (filter.platform && filter.platform !== "all") {
      filtered = filtered.filter((b) => b.platform === filter.platform);
    }
    if (filter.screen && filter.screen !== "all") {
      filtered = filtered.filter((b) => b.screen === filter.screen);
    }
    if (filter.isActive !== undefined) {
      filtered = filtered.filter((b) => b.isActive === filter.isActive);
    }
    if (filter.search && filter.search.trim()) {
      const s = filter.search.trim().toLowerCase();
      filtered = filtered.filter(
        (b) =>
          b.title.toLowerCase().includes(s) ||
          b.subtitle?.toLowerCase().includes(s) ||
          b.badge?.toLowerCase().includes(s) ||
          b.discountText?.toLowerCase().includes(s)
      );
    }

    filtered.sort((a, b) => a.displayOrder - b.displayOrder);

    const totalMatching = filtered.length;
    const totalPages = isAll ? 1 : Math.ceil(totalMatching / limit) || 1;
    const items = isAll ? filtered : filtered.slice(skip, skip + limit);

    const stats = {
      total: this.memoryCache.length,
      active: this.memoryCache.filter((b) => b.isActive).length,
      webHeroCount: this.memoryCache.filter((b) => b.platform === "web").length,
      mobileCount: this.memoryCache.filter((b) => b.platform === "mobile").length,
      mobileHomeCount: this.memoryCache.filter((b) => b.screen === "mobile_home").length,
      mobileAuthCount: this.memoryCache.filter((b) => b.screen === "mobile_auth").length,
    };

    return {
      items,
      page,
      limit,
      total: totalMatching,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      stats,
    };
  }

  public async findActive(platform?: string, screen?: string): Promise<BannerEntity[]> {
    if (isDatabaseConnected()) {
      try {
        await this.ensureSeeded();
        const query: Record<string, unknown> = { isActive: true };
        if (platform && platform !== "all") query.platform = platform;
        if (screen && screen !== "all") query.screen = screen;
        const docs = await BannerModel.find(query).sort({ displayOrder: 1 });
        return docs.map((d: BannerDocument) => d.toJSON() as BannerEntity);
      } catch {
        // fallback
      }
    }
    return this.memoryCache
      .filter(
        (b) =>
          b.isActive &&
          (!platform || platform === "all" || b.platform === platform) &&
          (!screen || screen === "all" || b.screen === screen)
      )
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  public async findById(id: string): Promise<BannerEntity | null> {
    if (isDatabaseConnected()) {
      try {
        const doc = await BannerModel.findOne({ id });
        if (doc) return doc.toJSON() as BannerEntity;
      } catch {
        // fallback
      }
    }
    return this.memoryCache.find((b) => b.id === id) || null;
  }

  public async createMany(items: (Omit<BannerEntity, "id"> & { id?: string })[]): Promise<BannerEntity[]> {
    const results: BannerEntity[] = [];
    for (const item of items) {
      const created = await this.create(item);
      results.push(created);
    }
    return results;
  }

  public async create(data: Omit<BannerEntity, "id"> & { id?: string }): Promise<BannerEntity> {
    const id = data.id || `banner-${Date.now()}`;
    let finalImageUrl = data.imageUrl;

    if (finalImageUrl?.startsWith("data:image")) {
      try {
        const uploadResult = await uploadService.uploadBase64(finalImageUrl, "vaishnavi-beauty/banners");
        finalImageUrl = uploadResult.secureUrl;
        logger.info(`☁️ Banner image automatically uploaded to Cloudinary: ${finalImageUrl}`);
      } catch (err) {
        logger.warn("Cloudinary upload failed for banner base64; retaining original image payload", err);
      }
    }

    const newBanner: BannerEntity = {
      id,
      title: data.title,
      subtitle: data.subtitle,
      badge: data.badge,
      discountText: data.discountText,
      imageUrl: finalImageUrl,
      linkUrl: data.linkUrl || "/#services",
      buttonText: data.buttonText || "Book Now",
      platform: data.platform || "web",
      screen: data.screen || (data.platform === "mobile" ? "mobile_home" : "web_hero"),
      placement: data.screen || (data.platform === "mobile" ? "mobile_home" : "web_hero"),
      displayOrder: data.displayOrder ?? this.memoryCache.length + 1,
      isActive: data.isActive !== false,
      startDate: data.startDate,
      endDate: data.endDate,
    };

    if (isDatabaseConnected()) {
      try {
        const doc = await BannerModel.create(newBanner);
        return doc.toJSON() as BannerEntity;
      } catch {
        // fallback
      }
    }

    this.memoryCache.push(newBanner);
    return newBanner;
  }

  public async update(id: string, data: Partial<BannerEntity>): Promise<BannerEntity | null> {
    const updatePayload = { ...data };
    if (updatePayload.imageUrl?.startsWith("data:image")) {
      try {
        const uploadResult = await uploadService.uploadBase64(updatePayload.imageUrl, "vaishnavi-beauty/banners");
        updatePayload.imageUrl = uploadResult.secureUrl;
        logger.info(`☁️ Banner image update uploaded to Cloudinary: ${updatePayload.imageUrl}`);
      } catch (err) {
        logger.warn("Cloudinary upload failed for banner base64 update; retaining original", err);
      }
    }

    if (isDatabaseConnected()) {
      try {
        const doc = await BannerModel.findOneAndUpdate({ id }, { $set: updatePayload }, { new: true });
        if (doc) return doc.toJSON() as BannerEntity;
      } catch {
        // fallback
      }
    }

    const idx = this.memoryCache.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    this.memoryCache[idx] = { ...this.memoryCache[idx], ...updatePayload };
    return this.memoryCache[idx];
  }

  public async delete(id: string): Promise<boolean> {
    if (isDatabaseConnected()) {
      try {
        const res = await BannerModel.deleteOne({ id });
        return res.deletedCount > 0;
      } catch {
        // fallback
      }
    }

    const initialLen = this.memoryCache.length;
    this.memoryCache = this.memoryCache.filter((b) => b.id !== id);
    return this.memoryCache.length < initialLen;
  }
}

export const bannerRepository = new MongoBannerRepository();
