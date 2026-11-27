import { CategoryItem } from "./categories.entity.js";
import { CategoryModel } from "./categories.model.js";
import { isDatabaseConnected } from "../../config/database.js";
import { uploadService } from "../upload/upload.service.js";
import logger from "../../utils/logger.js";

export const INITIAL_CATEGORIES: CategoryItem[] = [
  {
    id: "saree",
    name: "Saree Draping",
    badge: "Specialist",
    description: "Flawless pleating, pinning & modern styling for all fabrics",
    iconKey: "saree",
    imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80",
    displayOrder: 1,
    isActive: true,
  },
  {
    id: "makeup",
    name: "Bridal & Makeup",
    badge: "Trending",
    description: "HD & Waterproof bridal, party, and festive makeup looks",
    iconKey: "brush",
    imageUrl: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=600&q=80",
    displayOrder: 2,
    isActive: true,
  },
  {
    id: "hair",
    name: "Hair Styling",
    badge: "Popular",
    description: "Poola Jada, floral textured buns, curls & braids",
    iconKey: "hair",
    imageUrl: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80",
    displayOrder: 3,
    isActive: true,
  },
  {
    id: "packages",
    name: "Combos & Bridal",
    badge: "Save 30%",
    description: "Curated bundles for brides, bridesmaids & party events",
    iconKey: "gift",
    imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80",
    displayOrder: 4,
    isActive: true,
  },
  {
    id: "facial",
    name: "Facial & Glow",
    badge: "Glow",
    description: "Glow facials, anti-tan cleanups with branded kits",
    iconKey: "facial",
    imageUrl: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80",
    displayOrder: 5,
    isActive: true,
  },
  {
    id: "waxing",
    name: "Waxing & Threading",
    badge: "Hygienic",
    description: "Hygienic single-use wax cartridges & painless threading",
    iconKey: "waxing",
    imageUrl: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80",
    displayOrder: 6,
    isActive: true,
  },
  {
    id: "hands-feet",
    name: "Mani & Pedi",
    badge: "Relaxing",
    description: "Relaxing foot spas, nail cut & file with soothing massage",
    iconKey: "hands",
    imageUrl: "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=600&q=80",
    displayOrder: 7,
    isActive: true,
  },
];

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  stats?: {
    total: number;
    active: number;
    inactive: number;
  };
}

export interface ICategoryRepository {
  findAll(activeOnly?: boolean): Promise<CategoryItem[]>;
  findPaginated(activeOnly?: boolean, pagination?: PaginationParams): Promise<PaginatedResult<CategoryItem>>;
  findById(id: string): Promise<CategoryItem | null>;
  create(category: CategoryItem): Promise<CategoryItem>;
  update(id: string, updates: Partial<CategoryItem>): Promise<CategoryItem | null>;
  delete(id: string): Promise<boolean>;
}

export class MongoCategoryRepository implements ICategoryRepository {
  private fallbackMemory: CategoryItem[] = [...INITIAL_CATEGORIES];
  private isSeeded = false;

  private async ensureSeeded(): Promise<void> {
    if (!this.isSeeded && isDatabaseConnected()) {
      try {
        const count = await CategoryModel.countDocuments();
        if (count < INITIAL_CATEGORIES.length) {
          for (const cat of INITIAL_CATEGORIES) {
            await CategoryModel.updateOne({ id: cat.id }, { $set: cat }, { upsert: true });
          }
          logger.info(`🌱 Synchronized ${INITIAL_CATEGORIES.length} categories into MongoDB.`);
        }
        this.isSeeded = true;
      } catch (err) {
        logger.warn("Could not check/seed categories in MongoDB:", err);
      }
    }
  }

  public async findAll(activeOnly: boolean = true): Promise<CategoryItem[]> {
    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      const query = activeOnly ? { isActive: true } : {};
      const docs = await CategoryModel.find(query).sort({ displayOrder: 1 }).lean();
      return docs.map((doc) => ({
        id: doc.id,
        name: doc.name,
        badge: doc.badge,
        description: doc.description,
        iconKey: doc.iconKey,
        imageUrl: doc.imageUrl,
        displayOrder: doc.displayOrder,
        isActive: doc.isActive,
      }));
    }

    let result = [...this.fallbackMemory];
    if (activeOnly) {
      result = result.filter((c) => c.isActive !== false);
    }
    return result.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }

  public async findPaginated(
    activeOnly: boolean = true,
    pagination: PaginationParams = {}
  ): Promise<PaginatedResult<CategoryItem>> {
    const page = Math.max(1, Number(pagination.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(pagination.limit) || 10));
    const skip = (page - 1) * limit;

    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      const query = activeOnly ? { isActive: true } : {};
      const [total, docs, allDocs] = await Promise.all([
        CategoryModel.countDocuments(query),
        CategoryModel.find(query)
          .sort({ displayOrder: 1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        CategoryModel.find({}, { isActive: 1 }).lean(),
      ]);

      const items: CategoryItem[] = docs.map((doc) => ({
        id: doc.id,
        name: doc.name,
        badge: doc.badge,
        description: doc.description,
        iconKey: doc.iconKey,
        imageUrl: doc.imageUrl,
        displayOrder: doc.displayOrder,
        isActive: doc.isActive,
      }));

      const totalPages = Math.ceil(total / limit) || 1;
      const stats = {
        total: allDocs.length,
        active: allDocs.filter((d) => d.isActive !== false).length,
        inactive: allDocs.filter((d) => d.isActive === false).length,
      };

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

    // Fallback in-memory pagination
    let all = [...this.fallbackMemory];
    if (activeOnly) {
      all = all.filter((c) => c.isActive !== false);
    }
    all.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

    const total = all.length;
    const items = all.slice(skip, skip + limit);
    const totalPages = Math.ceil(total / limit) || 1;
    const stats = {
      total: this.fallbackMemory.length,
      active: this.fallbackMemory.filter((c) => c.isActive !== false).length,
      inactive: this.fallbackMemory.filter((c) => c.isActive === false).length,
    };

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

  public async findById(id: string): Promise<CategoryItem | null> {
    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      const doc = await CategoryModel.findOne({ id }).lean();
      if (!doc) return null;
      return {
        id: doc.id,
        name: doc.name,
        badge: doc.badge,
        description: doc.description,
        iconKey: doc.iconKey,
        imageUrl: doc.imageUrl,
        displayOrder: doc.displayOrder,
        isActive: doc.isActive,
      };
    }

    const item = this.fallbackMemory.find((c) => c.id === id);
    return item ? { ...item } : null;
  }

  public async create(category: CategoryItem): Promise<CategoryItem> {
    const payload = { ...category };
    if (payload.imageUrl?.startsWith("data:image")) {
      try {
        const uploadRes = await uploadService.uploadBase64(payload.imageUrl, "vaishnavi-beauty/categories");
        payload.imageUrl = uploadRes.secureUrl;
        logger.info(`☁️ Category image automatically uploaded to Cloudinary: ${payload.imageUrl}`);
      } catch (err) {
        logger.warn("Cloudinary upload failed for category base64, using original", err);
      }
    }

    if (isDatabaseConnected()) {
      const doc = await CategoryModel.create(payload);
      return doc.toJSON() as CategoryItem;
    }

    this.fallbackMemory.push(payload);
    return { ...payload };
  }

  public async update(id: string, updates: Partial<CategoryItem>): Promise<CategoryItem | null> {
    const payload = { ...updates };
    if (payload.imageUrl?.startsWith("data:image")) {
      try {
        const uploadRes = await uploadService.uploadBase64(payload.imageUrl, "vaishnavi-beauty/categories");
        payload.imageUrl = uploadRes.secureUrl;
        logger.info(`☁️ Category image update uploaded to Cloudinary: ${payload.imageUrl}`);
      } catch (err) {
        logger.warn("Cloudinary upload failed for category update base64, using original", err);
      }
    }

    if (isDatabaseConnected()) {
      const doc = await CategoryModel.findOneAndUpdate(
        { id },
        { $set: payload },
        { new: true }
      ).lean();
      if (!doc) return null;
      return {
        id: doc.id,
        name: doc.name,
        badge: doc.badge,
        description: doc.description,
        iconKey: doc.iconKey,
        imageUrl: doc.imageUrl,
        displayOrder: doc.displayOrder,
        isActive: doc.isActive,
      };
    }

    const index = this.fallbackMemory.findIndex((c) => c.id === id);
    if (index === -1) return null;

    this.fallbackMemory[index] = {
      ...this.fallbackMemory[index],
      ...payload,
    };
    return { ...this.fallbackMemory[index] };
  }

  public async delete(id: string): Promise<boolean> {
    if (isDatabaseConnected()) {
      const res = await CategoryModel.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    }

    const initialLen = this.fallbackMemory.length;
    this.fallbackMemory = this.fallbackMemory.filter((c) => c.id !== id);
    return this.fallbackMemory.length < initialLen;
  }
}

export const categoryRepository = new MongoCategoryRepository();
