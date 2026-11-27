import { FieldValidationError } from "../../errors/validationError.js";

export interface CreateCategoryDto {
  id?: string;
  name: string;
  badge?: string;
  description?: string;
  iconKey?: string;
  imageUrl: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateCategoryDto {
  name?: string;
  badge?: string;
  description?: string;
  iconKey?: string;
  imageUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export const validateCreateCategory = (data: unknown): { errors?: FieldValidationError[]; value?: CreateCategoryDto } => {
  const errors: FieldValidationError[] = [];
  const body = (data || {}) as Record<string, unknown>;

  if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
    errors.push({ field: "name", message: "Category name is required" });
  }

  if (!body.imageUrl || typeof body.imageUrl !== "string" || body.imageUrl.trim().length === 0) {
    errors.push({ field: "imageUrl", message: "Category imageUrl is required" });
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    value: {
      id: typeof body.id === "string" && body.id.trim() ? body.id.trim() : undefined,
      name: (body.name as string).trim(),
      badge: typeof body.badge === "string" ? body.badge.trim() : undefined,
      description: typeof body.description === "string" ? body.description.trim() : "",
      iconKey: typeof body.iconKey === "string" ? body.iconKey.trim() : "sparkles",
      imageUrl: (body.imageUrl as string).trim(),
      displayOrder: body.displayOrder !== undefined ? Number(body.displayOrder) : 0,
      isActive: body.isActive !== undefined ? (body.isActive === true || body.isActive === "true") : true,
    },
  };
};

export const validateUpdateCategory = (data: unknown): { errors?: FieldValidationError[]; value?: UpdateCategoryDto } => {
  const body = (data || {}) as Record<string, unknown>;
  const value: UpdateCategoryDto = {};

  if (body.name !== undefined) value.name = String(body.name).trim();
  if (body.badge !== undefined) value.badge = String(body.badge).trim();
  if (body.description !== undefined) value.description = String(body.description).trim();
  if (body.iconKey !== undefined) value.iconKey = String(body.iconKey).trim();
  if (body.imageUrl !== undefined) value.imageUrl = String(body.imageUrl).trim();
  if (body.displayOrder !== undefined) value.displayOrder = Number(body.displayOrder);
  if (body.isActive !== undefined) value.isActive = body.isActive === true || body.isActive === "true";

  return { value };
};
