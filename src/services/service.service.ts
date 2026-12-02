import mongoose from "mongoose";
import { ServiceModel, IService } from "../models/index.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { NotFoundError } from "../errors/notFoundError.js";

export interface ServiceFilter {
  category?: string;
  search?: string;
  limit?: number;
}

export class ServiceService {
  // 1. Get services (optionally filtered by activeOnly for public)
  async getServices(filter: ServiceFilter = {}, activeOnly: boolean = false) {
    ensureDatabaseConnected();
    const { category, search, limit } = filter;

    const query: Record<string, unknown> = {};
    if (activeOnly) query.isActive = { $ne: false };
    if (category && category !== "all") query.categoryId = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    let q = ServiceModel.find(query).sort({ categoryId: 1, title: 1 });
    if (limit) q = q.limit(Number(limit));
    return q.lean();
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
    const total = await ServiceModel.countDocuments();
    const active = await ServiceModel.countDocuments({ isActive: true });
    const popular = await ServiceModel.countDocuments({ isPopular: true });
    return { total, active, popular };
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
