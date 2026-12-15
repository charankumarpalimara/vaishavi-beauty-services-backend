import { CategoryModel, ICategory } from "../models/index.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { NotFoundError } from "../errors/notFoundError.js";

export interface CategoryFilter {
  activeOnly?: boolean;
  search?: string;
  isActive?: boolean | string;
  page?: number;
  limit?: number;
}

export class CategoryService {
  private buildQuery(filter: CategoryFilter = {}) {
    const query: Record<string, unknown> = {};

    if (filter.activeOnly) {
      query.isActive = true;
    } else if (
      filter.isActive !== undefined &&
      filter.isActive !== "" &&
      filter.isActive !== "all"
    ) {
      const activeBool = filter.isActive === true || filter.isActive === "true";
      query.isActive = activeBool ? { $ne: false } : false;
    }

    if (filter.search?.trim()) {
      const trimmed = filter.search.trim();
      query.$or = [
        { name: { $regex: trimmed, $options: "i" } },
        { description: { $regex: trimmed, $options: "i" } },
        { badge: { $regex: trimmed, $options: "i" } },
      ];
    }

    return query;
  }

  // 1. Get categories (admin or client)
  async getCategories(activeOnly: boolean = false) {
    ensureDatabaseConnected();
    const query = activeOnly ? { isActive: true } : {};
    return CategoryModel.find(query).sort({ displayOrder: 1 }).lean();
  }

  // 1b. Get stats (admin)
  async getStats() {
    ensureDatabaseConnected();
    const allCategories = await CategoryModel.find({}, { isActive: 1 }).lean();
    const active = allCategories.filter((c) => c.isActive !== false).length;
    return {
      total: allCategories.length,
      active,
      inactive: allCategories.length - active,
    };
  }

  // 1c. Get paginated categories with stats (admin)
  async getPaginatedCategories(filter: CategoryFilter = {}) {
    ensureDatabaseConnected();
    const query = this.buildQuery(filter);
    const hasPaginationParams =
      filter.page !== undefined || filter.limit !== undefined;

    if (!hasPaginationParams) {
      const [categories, stats] = await Promise.all([
        CategoryModel.find(query).sort({ displayOrder: 1 }).lean(),
        this.getStats(),
      ]);

      return {
        categories,
        pagination: {
          page: 1,
          limit: categories.length || 1,
          total: categories.length,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
        stats,
      };
    }

    const page = Math.max(1, Number(filter.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filter.limit) || 8));
    const skip = (page - 1) * limit;

    const [categories, total, stats] = await Promise.all([
      CategoryModel.find(query)
        .sort({ displayOrder: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      CategoryModel.countDocuments(query),
      this.getStats(),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      categories,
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

  // 2. Get category by ID
  async getCategoryById(id: string) {
    ensureDatabaseConnected();
    const cat = await CategoryModel.findOne({ id }).lean();
    if (!cat) throw new NotFoundError("Category not found");
    return cat;
  }

  // 3. Create category (admin)
  async createCategory(data: Partial<ICategory>) {
    ensureDatabaseConnected();
    const newCat: ICategory = {
      id: data.id || `cat-${Date.now()}`,
      name: data.name || "Untitled Category",
      badge: data.badge,
      description: data.description || "",
      iconKey: data.iconKey || "sparkles",
      imageUrl: data.imageUrl || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
      displayOrder: data.displayOrder ? Number(data.displayOrder) : 10,
      isActive: true,
    };

    const created = await CategoryModel.create(newCat);
    return created.toJSON();
  }

  // 4. Update category (admin)
  async updateCategory(id: string, updates: Record<string, unknown>) {
    ensureDatabaseConnected();
    if (updates.displayOrder !== undefined) updates.displayOrder = Number(updates.displayOrder);

    const updated = await CategoryModel.findOneAndUpdate({ id }, updates, { new: true }).lean();
    if (!updated) throw new NotFoundError("Category not found");
    return updated;
  }

  // 5. Delete category (admin)
  async deleteCategory(id: string) {
    ensureDatabaseConnected();
    await CategoryModel.deleteOne({ id });
    return { deleted: true, id };
  }
}

export const categoryService = new CategoryService();
