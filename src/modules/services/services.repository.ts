import { ServiceItem } from "./services.entity.js";
import { FilterServicesDto } from "./services.dto.js";
import { ServiceModel } from "./services.model.js";
import { INITIAL_SERVICES } from "../../data/mockData.js";
import { isDatabaseConnected } from "../../config/database.js";
import { uploadService } from "../upload/upload.service.js";
import logger from "../../utils/logger.js";

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface ServiceStats {
  totalServices: number;
  activeCount: number;
  inactiveCount: number;
  activeCategoriesCount: number;
  popularCount: number;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
}

export interface PaginatedServicesResult {
  items: ServiceItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  stats: ServiceStats;
}

export interface IServiceRepository {
  findAll(filter?: FilterServicesDto): Promise<ServiceItem[]>;
  findPaginated(filter?: FilterServicesDto, pagination?: PaginationParams): Promise<PaginatedServicesResult>;
  getStats(): Promise<ServiceStats>;
  findById(id: string): Promise<ServiceItem | null>;
  create(service: ServiceItem): Promise<ServiceItem>;
  update(id: string, updates: Partial<ServiceItem>): Promise<ServiceItem | null>;
  delete(id: string): Promise<boolean>;
}

export class MongoServiceRepository implements IServiceRepository {
  private fallbackMemory: ServiceItem[] = [...INITIAL_SERVICES];
  private isSeeded = false;

  private async ensureSeeded(): Promise<void> {
    if (!this.isSeeded && isDatabaseConnected()) {
      try {
        const count = await ServiceModel.countDocuments();
        if (count < INITIAL_SERVICES.length) {
          for (const svc of INITIAL_SERVICES) {
            await ServiceModel.updateOne({ id: svc.id }, { $set: svc }, { upsert: true });
          }
          logger.info(`🌱 Synchronized ${INITIAL_SERVICES.length} services into MongoDB.`);
        }
        this.isSeeded = true;
      } catch (err) {
        logger.warn("Could not check/seed services in MongoDB:", err);
      }
    }
  }

  public async getStats(): Promise<ServiceStats> {
    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      const all = await ServiceModel.find().lean();
      const totalServices = all.length;
      const activeCount = all.filter((s) => s.isActive !== false).length;
      const inactiveCount = all.filter((s) => s.isActive === false).length;
      const categoriesSet = new Set(all.map((s) => s.categoryId));
      const popularCount = all.filter((s) => s.isPopular || Boolean(s.tag)).length;
      const prices = all.map((s) => s.price);
      const minPrice = prices.length ? Math.min(...prices) : 0;
      const maxPrice = prices.length ? Math.max(...prices) : 0;
      const avgPrice = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0;

      return {
        totalServices,
        activeCount,
        inactiveCount,
        activeCategoriesCount: categoriesSet.size,
        popularCount,
        minPrice,
        maxPrice,
        avgPrice,
      };
    }

    const all = this.fallbackMemory;
    const totalServices = all.length;
    const activeCount = all.filter((s) => s.isActive !== false).length;
    const inactiveCount = all.filter((s) => s.isActive === false).length;
    const categoriesSet = new Set(all.map((s) => s.categoryId));
    const popularCount = all.filter((s) => s.isPopular || Boolean(s.tag)).length;
    const prices = all.map((s) => s.price);
    const minPrice = prices.length ? Math.min(...prices) : 0;
    const maxPrice = prices.length ? Math.max(...prices) : 0;
    const avgPrice = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0;

    return {
      totalServices,
      activeCount,
      inactiveCount,
      activeCategoriesCount: categoriesSet.size,
      popularCount,
      minPrice,
      maxPrice,
      avgPrice,
    };
  }

  public async findAll(filter?: FilterServicesDto): Promise<ServiceItem[]> {
    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      const query: Record<string, unknown> = {};

      if (filter?.category && filter.category !== "all") {
        query.categoryId = filter.category;
      }

      if (filter?.isActive !== undefined) {
        query.isActive = filter.isActive;
      }

      if (filter?.search) {
        const q = filter.search;
        query.$or = [
          { title: { $regex: q, $options: "i" } },
          { description: { $regex: q, $options: "i" } },
        ];
      }

      const docs = await ServiceModel.find(query).lean();
      return docs.map((doc) => ({
        id: doc.id,
        title: doc.title,
        categoryId: doc.categoryId,
        categoryName: doc.categoryName,
        price: doc.price,
        originalPrice: doc.originalPrice,
        durationMinutes: doc.durationMinutes,
        rating: doc.rating,
        reviewsCount: doc.reviewsCount,
        description: doc.description,
        inclusions: doc.inclusions,
        image: doc.image,
        isPopular: doc.isPopular,
        tag: doc.tag,
        isActive: doc.isActive !== false,
      }));
    }

    let result = [...this.fallbackMemory];
    if (filter?.category && filter.category !== "all") {
      result = result.filter((s) => s.categoryId === filter.category);
    }
    if (filter?.isActive !== undefined) {
      result = result.filter((s) => (s.isActive !== false) === filter.isActive);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      result = result.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
      );
    }
    return result;
  }

  public async findPaginated(
    filter?: FilterServicesDto,
    pagination: PaginationParams = {}
  ): Promise<PaginatedServicesResult> {
    const page = Math.max(1, Number(pagination.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(pagination.limit) || 10));
    const skip = (page - 1) * limit;

    const stats = await this.getStats();

    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      const query: Record<string, unknown> = {};

      if (filter?.category && filter.category !== "all") {
        query.categoryId = filter.category;
      }

      if (filter?.isActive !== undefined) {
        query.isActive = filter.isActive;
      }

      if (filter?.search) {
        const q = filter.search;
        query.$or = [
          { title: { $regex: q, $options: "i" } },
          { description: { $regex: q, $options: "i" } },
          { categoryName: { $regex: q, $options: "i" } },
        ];
      }

      const [total, docs] = await Promise.all([
        ServiceModel.countDocuments(query),
        ServiceModel.find(query)
          .skip(skip)
          .limit(limit)
          .lean(),
      ]);

      const items: ServiceItem[] = docs.map((doc) => ({
        id: doc.id,
        title: doc.title,
        categoryId: doc.categoryId,
        categoryName: doc.categoryName,
        price: doc.price,
        originalPrice: doc.originalPrice,
        durationMinutes: doc.durationMinutes,
        rating: doc.rating,
        reviewsCount: doc.reviewsCount,
        description: doc.description,
        inclusions: doc.inclusions,
        image: doc.image,
        isPopular: doc.isPopular,
        tag: doc.tag,
        isActive: doc.isActive !== false,
      }));

      const totalPages = Math.ceil(total / limit) || 1;

      return {
        items,
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        stats,
      };
    }

    // In-memory fallback
    let all = [...this.fallbackMemory];
    if (filter?.category && filter.category !== "all") {
      all = all.filter((s) => s.categoryId === filter.category);
    }
    if (filter?.isActive !== undefined) {
      all = all.filter((s) => (s.isActive !== false) === filter.isActive);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      all = all.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.categoryName.toLowerCase().includes(q)
      );
    }

    const total = all.length;
    const items = all.slice(skip, skip + limit);
    const totalPages = Math.ceil(total / limit) || 1;

    return {
      items,
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      stats,
    };
  }

  public async findById(id: string): Promise<ServiceItem | null> {
    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      const doc = await ServiceModel.findOne({ id }).lean();
      if (!doc) return null;
      return {
        id: doc.id,
        title: doc.title,
        categoryId: doc.categoryId,
        categoryName: doc.categoryName,
        price: doc.price,
        originalPrice: doc.originalPrice,
        durationMinutes: doc.durationMinutes,
        rating: doc.rating,
        reviewsCount: doc.reviewsCount,
        description: doc.description,
        inclusions: doc.inclusions,
        image: doc.image,
        isPopular: doc.isPopular,
        tag: doc.tag,
        isActive: doc.isActive !== false,
      };
    }

    const item = this.fallbackMemory.find((s) => s.id === id);
    return item ? { ...item } : null;
  }

  public async create(service: ServiceItem): Promise<ServiceItem> {
    const payload = { ...service };
    if (payload.image?.startsWith("data:image")) {
      try {
        const uploadRes = await uploadService.uploadBase64(payload.image, "vaishnavi-beauty/services");
        payload.image = uploadRes.secureUrl;
        logger.info(`☁️ Service image uploaded to Cloudinary: ${payload.image}`);
      } catch (err) {
        logger.warn("Cloudinary upload failed for service base64, using original", err);
      }
    }

    if (isDatabaseConnected()) {
      const doc = await ServiceModel.create(payload);
      const json = doc.toJSON() as ServiceItem;
      return json;
    }

    this.fallbackMemory.unshift(payload);
    return { ...payload };
  }

  public async update(id: string, updates: Partial<ServiceItem>): Promise<ServiceItem | null> {
    const payload = { ...updates };
    if (payload.image?.startsWith("data:image")) {
      try {
        const uploadRes = await uploadService.uploadBase64(payload.image, "vaishnavi-beauty/services");
        payload.image = uploadRes.secureUrl;
        logger.info(`☁️ Service image update uploaded to Cloudinary: ${payload.image}`);
      } catch (err) {
        logger.warn("Cloudinary upload failed for service update base64, using original", err);
      }
    }

    if (isDatabaseConnected()) {
      const doc = await ServiceModel.findOneAndUpdate(
        { id },
        { $set: payload },
        { new: true }
      ).lean();

      if (!doc) return null;
      return {
        id: doc.id,
        title: doc.title,
        categoryId: doc.categoryId,
        categoryName: doc.categoryName,
        price: doc.price,
        originalPrice: doc.originalPrice,
        durationMinutes: doc.durationMinutes,
        rating: doc.rating,
        reviewsCount: doc.reviewsCount,
        description: doc.description,
        inclusions: doc.inclusions,
        image: doc.image,
        isPopular: doc.isPopular,
        tag: doc.tag,
        isActive: doc.isActive !== false,
      };
    }

    const index = this.fallbackMemory.findIndex((s) => s.id === id);
    if (index === -1) return null;

    this.fallbackMemory[index] = {
      ...this.fallbackMemory[index],
      ...updates,
    };
    return { ...this.fallbackMemory[index] };
  }

  public async delete(id: string): Promise<boolean> {
    if (isDatabaseConnected()) {
      const result = await ServiceModel.deleteOne({ id });
      return (result.deletedCount ?? 0) > 0;
    }

    const initialLen = this.fallbackMemory.length;
    this.fallbackMemory = this.fallbackMemory.filter((s) => s.id !== id);
    return this.fallbackMemory.length < initialLen;
  }
}

export const serviceRepository = new MongoServiceRepository();
