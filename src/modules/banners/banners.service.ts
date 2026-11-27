import { BannerEntity } from "./banners.entity.js";
import { bannerRepository, IBannerRepository } from "./banners.repository.js";
import { NotFoundError } from "../../errors/notFoundError.js";

export class BannerService {
  constructor(private readonly repo: IBannerRepository = bannerRepository) {}

  public async getAllBanners(query?: {
    platform?: string;
    screen?: string;
    isActive?: boolean;
    search?: string;
    page?: number;
    limit?: number;
    all?: boolean;
  }): Promise<{
    banners: BannerEntity[];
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
  }> {
    const result = await this.repo.findPaginated(
      {
        platform: query?.platform,
        screen: query?.screen,
        isActive: query?.isActive,
        search: query?.search,
      },
      {
        page: query?.page,
        limit: query?.limit,
        all: query?.all,
      }
    );

    return {
      banners: result.items,
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
      hasNextPage: result.hasNextPage,
      hasPrevPage: result.hasPrevPage,
      stats: result.stats,
    };
  }

  public async getActiveBanners(platform?: string, screen?: string): Promise<BannerEntity[]> {
    return this.repo.findActive(platform, screen);
  }

  public async getBannerById(id: string): Promise<BannerEntity> {
    const banner = await this.repo.findById(id);
    if (!banner) {
      throw new NotFoundError(`Banner with ID '${id}' not found`);
    }
    return banner;
  }

  public async createBanner(data: Omit<BannerEntity, "id">): Promise<BannerEntity> {
    return this.repo.create(data);
  }

  public async createManyBanners(items: Omit<BannerEntity, "id">[]): Promise<BannerEntity[]> {
    return this.repo.createMany(items);
  }

  public async updateBanner(id: string, data: Partial<BannerEntity>): Promise<BannerEntity> {
    const updated = await this.repo.update(id, data);
    if (!updated) {
      throw new NotFoundError(`Banner with ID '${id}' not found`);
    }
    return updated;
  }

  public async deleteBanner(id: string): Promise<boolean> {
    const deleted = await this.repo.delete(id);
    if (!deleted) {
      throw new NotFoundError(`Banner with ID '${id}' not found`);
    }
    return true;
  }
}

export const bannerService = new BannerService();
