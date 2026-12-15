import mongoose from "mongoose";
import { ServiceModel, IService } from "../models/index.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { NotFoundError } from "../errors/notFoundError.js";

export interface ServiceFilter {
  category?: string;
  search?: string;
  isActive?: boolean | string;
  page?: number;
  limit?: number;
}

export class ServiceService {
  private buildQuery(filter: ServiceFilter = {}, activeOnly: boolean = false) {
    const { category, search, isActive } = filter;

    const query: Record<string, unknown> = {};
    if (activeOnly) {
      query.isActive = { $ne: false };
    } else if (isActive !== undefined && isActive !== "" && isActive !== "all") {
      const activeBool = isActive === true || isActive === "true";
      query.isActive = activeBool ? { $ne: false } : false;
    }

    if (category && category !== "all") query.categoryId = category;
    if (search?.trim()) {
      const trimmed = search.trim();
      query.$or = [
        { title: { $regex: trimmed, $options: "i" } },
        { description: { $regex: trimmed, $options: "i" } },
        { categoryName: { $regex: trimmed, $options: "i" } },
        { tag: { $regex: trimmed, $options: "i" } },
      ];
    }

    return query;
  }

  // 1. Get services (optionally filtered by activeOnly for public)
  async getServices(filter: ServiceFilter = {}, activeOnly: boolean = false) {
    ensureDatabaseConnected();
    const { limit, page } = filter;
    const query = this.buildQuery(filter, activeOnly);

    const limitNum = limit ? Math.max(1, Number(limit)) : undefined;
    const pageNum = page ? Math.max(1, Number(page)) : 1;

    let q = ServiceModel.find(query).sort({ categoryId: 1, title: 1 });
    if (limitNum) {
      q = q.skip((pageNum - 1) * limitNum).limit(limitNum);
    }
    return q.lean();
  }

  // 1b. Get paginated services with stats (admin)
  async getPaginatedServices(filter: ServiceFilter = {}, activeOnly: boolean = false) {
    ensureDatabaseConnected();
    const page = Math.max(1, Number(filter.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filter.limit) || 10));
    const skip = (page - 1) * limit;
    const query = this.buildQuery(filter, activeOnly);

    const [services, total, stats] = await Promise.all([
      ServiceModel.find(query)
        .sort({ categoryId: 1, title: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ServiceModel.countDocuments(query),
      this.getStats(),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      services,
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

  // 2. Get service by ID (supports both custom `id` and MongoDB `_id`)
  async getServiceById(id: string) {
    ensureDatabaseConnected();
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ id }, { _id: id }] }
      : { id };
    const service = await ServiceModel.findOne(query).lean();
    if (!service) throw new NotFoundError("Service not found");
    return service;
  }

  // 3. Get statistics (admin)
  async getStats() {
    ensureDatabaseConnected();
    const allServices = await ServiceModel.find(
      {},
      { isActive: 1, isPopular: 1, categoryId: 1, price: 1 }
    ).lean();

    const activeServices = allServices.filter((s) => s.isActive !== false);
    const prices = allServices
      .map((s) => Number(s.price))
      .filter((p) => !Number.isNaN(p) && p >= 0);

    return {
      totalServices: allServices.length,
      activeCount: activeServices.length,
      inactiveCount: allServices.length - activeServices.length,
      activeCategoriesCount: new Set(
        activeServices.map((s) => s.categoryId).filter(Boolean)
      ).size,
      popularCount: allServices.filter((s) => s.isPopular).length,
      minPrice: prices.length ? Math.min(...prices) : 0,
      maxPrice: prices.length ? Math.max(...prices) : 0,
      avgPrice: prices.length
        ? Math.round(prices.reduce((sum, p) => sum + p, 0) / prices.length)
        : 0,
    };
  }

  // 4. Create new service (admin)
  async createService(data: Partial<IService>) {
    ensureDatabaseConnected();
    const newService: IService = {
      id: data.id || `svc-${Date.now()}`,
      title: data.title || "Untitled Service",
      categoryId: data.categoryId || "saree",
      categoryName: data.categoryName || "Saree Draping",
      price: Number(data.price || 0),
      originalPrice: data.originalPrice ? Number(data.originalPrice) : undefined,
      durationMinutes: data.durationMinutes ? Number(data.durationMinutes) : 45,
      rating: 5.0,
      reviewsCount: 1,
      description: data.description || "",
      inclusions: Array.isArray(data.inclusions) ? data.inclusions : [],
      image: data.image || "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80",
      isPopular: data.isPopular === true || String(data.isPopular) === "true",
      tag: data.tag || undefined,
      isActive: true,
    };

    const created = await ServiceModel.create(newService);
    return created.toJSON();
  }

  // 5. Update service (admin)
  async updateService(id: string, updates: Record<string, unknown>) {
    ensureDatabaseConnected();
    if (updates.price) updates.price = Number(updates.price);
    if (updates.originalPrice) updates.originalPrice = Number(updates.originalPrice);
    if (updates.durationMinutes) updates.durationMinutes = Number(updates.durationMinutes);
    if (updates.isPopular !== undefined) {
      updates.isPopular = updates.isPopular === true || updates.isPopular === "true";
    }

    const updated = await ServiceModel.findOneAndUpdate({ id }, updates, { new: true }).lean();
    if (!updated) throw new NotFoundError("Service not found");
    return updated;
  }

  // 6. Update service price (admin quick edit)
  async updatePrice(id: string, price: number) {
    ensureDatabaseConnected();
    const updated = await ServiceModel.findOneAndUpdate(
      { id },
      { price: Number(price) },
      { new: true }
    ).lean();
    if (!updated) throw new NotFoundError("Service not found");
    return updated;
  }

  // 7. Delete service (admin)
  async deleteService(id: string) {
    ensureDatabaseConnected();
    await ServiceModel.deleteOne({ id });
    return { deleted: true, id };
  }
}

export const serviceService = new ServiceService();
