import { ICategoryRepository, categoryRepository, PaginationParams, PaginatedResult } from "./categories.repository.js";
import { CreateCategoryDto, UpdateCategoryDto } from "./categories.dto.js";
import { CategoryItem } from "./categories.entity.js";
import { NotFoundError } from "../../errors/notFoundError.js";
import { ConflictError } from "../../errors/conflictError.js";

export class CategoriesService {
  constructor(private readonly repository: ICategoryRepository = categoryRepository) {}

  public async getAllCategories(activeOnly?: boolean): Promise<CategoryItem[]> {
    return this.repository.findAll(activeOnly);
  }

  public async getPaginatedCategories(
    activeOnly?: boolean,
    pagination?: PaginationParams
  ): Promise<PaginatedResult<CategoryItem>> {
    return this.repository.findPaginated(activeOnly, pagination);
  }

  public async getCategoryById(id: string): Promise<CategoryItem> {
    const category = await this.repository.findById(id);
    if (!category) {
      throw new NotFoundError(`Category with ID '${id}' not found`);
    }
    return category;
  }

  public async createCategory(dto: CreateCategoryDto): Promise<CategoryItem> {
    const slug = dto.id || dto.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    const existing = await this.repository.findById(slug);
    if (existing) {
      throw new ConflictError(`Category with ID '${slug}' already exists`);
    }

    const newCategory: CategoryItem = {
      id: slug,
      name: dto.name,
      badge: dto.badge,
      description: dto.description || "",
      iconKey: dto.iconKey || "sparkles",
      imageUrl: dto.imageUrl,
      displayOrder: dto.displayOrder || 0,
      isActive: dto.isActive !== undefined ? dto.isActive : true,
    };

    return this.repository.create(newCategory);
  }

  public async updateCategory(id: string, dto: UpdateCategoryDto): Promise<CategoryItem> {
    const updated = await this.repository.update(id, dto);
    if (!updated) {
      throw new NotFoundError(`Category with ID '${id}' not found`);
    }
    return updated;
  }

  public async deleteCategory(id: string): Promise<boolean> {
    const deleted = await this.repository.delete(id);
    if (!deleted) {
      throw new NotFoundError(`Category with ID '${id}' not found`);
    }
    return true;
  }
}

export const categoriesService = new CategoriesService();
