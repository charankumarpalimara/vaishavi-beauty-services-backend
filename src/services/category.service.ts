import { CategoryModel, ICategory } from "../models/index.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { NotFoundError } from "../errors/notFoundError.js";

export class CategoryService {
  // 1. Get categories (admin or client)
  async getCategories(activeOnly: boolean = false) {
    ensureDatabaseConnected();
    const query = activeOnly ? { isActive: true } : {};
    return CategoryModel.find(query).sort({ displayOrder: 1 }).lean();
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
