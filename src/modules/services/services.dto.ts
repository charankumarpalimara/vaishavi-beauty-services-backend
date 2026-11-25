import { FieldValidationError } from "../../errors/validationError.js";

export interface CreateServiceDto {
  title: string;
  categoryId?: string;
  categoryName?: string;
  price: number;
  originalPrice?: number;
  durationMinutes?: number;
  description?: string;
  inclusions?: string[];
  image?: string;
  isPopular?: boolean;
  tag?: string;
}

export interface UpdateServiceDto {
  title?: string;
  categoryId?: string;
  categoryName?: string;
  price?: number;
  originalPrice?: number;
  durationMinutes?: number;
  description?: string;
  inclusions?: string[];
  image?: string;
  isPopular?: boolean;
  tag?: string;
}

export interface UpdateServicePriceDto {
  price: number;
}

export interface FilterServicesDto {
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const validateCreateService = (data: unknown): { errors?: FieldValidationError[]; value?: CreateServiceDto } => {
  const errors: FieldValidationError[] = [];
  const body = (data || {}) as Record<string, unknown>;

  if (!body.title || typeof body.title !== "string" || body.title.trim().length === 0) {
    errors.push({ field: "title", message: "Title is required and must be a non-empty string" });
  }

  const price = Number(body.price);
  if (body.price === undefined || isNaN(price) || price <= 0) {
    errors.push({ field: "price", message: "Price must be a valid positive number" });
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    value: {
      title: (body.title as string).trim(),
      categoryId: typeof body.categoryId === "string" ? body.categoryId.trim() : "custom",
      categoryName: typeof body.categoryName === "string" ? body.categoryName.trim() : "Custom",
      price,
      originalPrice: body.originalPrice !== undefined ? Number(body.originalPrice) : undefined,
      durationMinutes: body.durationMinutes ? Number(body.durationMinutes) : 30,
      description: typeof body.description === "string" ? body.description.trim() : "",
      inclusions: Array.isArray(body.inclusions) ? body.inclusions.map(String) : [],
      image: typeof body.image === "string" ? body.image.trim() : "",
      isPopular: Boolean(body.isPopular),
      tag: typeof body.tag === "string" ? body.tag.trim() : undefined,
    },
  };
};

export const validateUpdateService = (data: unknown): { errors?: FieldValidationError[]; value?: UpdateServiceDto } => {
  const errors: FieldValidationError[] = [];
  const body = (data || {}) as Record<string, unknown>;

  const val: UpdateServiceDto = {};

  if (body.title !== undefined) {
    if (typeof body.title !== "string" || body.title.trim().length === 0) {
      errors.push({ field: "title", message: "Title cannot be empty" });
    } else {
      val.title = body.title.trim();
    }
  }

  if (body.price !== undefined) {
    const price = Number(body.price);
    if (isNaN(price) || price <= 0) {
      errors.push({ field: "price", message: "Price must be positive" });
    } else {
      val.price = price;
    }
  }

  if (body.categoryId !== undefined && typeof body.categoryId === "string") {
    val.categoryId = body.categoryId.trim();
  }
  if (body.categoryName !== undefined && typeof body.categoryName === "string") {
    val.categoryName = body.categoryName.trim();
  }
  if (body.originalPrice !== undefined) {
    val.originalPrice = Number(body.originalPrice);
  }
  if (body.durationMinutes !== undefined) {
    val.durationMinutes = Number(body.durationMinutes);
  }
  if (body.description !== undefined && typeof body.description === "string") {
    val.description = body.description.trim();
  }
  if (body.image !== undefined && typeof body.image === "string") {
    val.image = body.image.trim();
  }
  if (body.inclusions !== undefined && Array.isArray(body.inclusions)) {
    val.inclusions = body.inclusions.map(String);
  }
  if (body.isPopular !== undefined) {
    val.isPopular = Boolean(body.isPopular);
  }
  if (body.tag !== undefined && typeof body.tag === "string") {
    val.tag = body.tag.trim();
  }

  if (errors.length > 0) return { errors };
  return { value: val };
};

export const validateUpdateServicePrice = (data: unknown): { errors?: FieldValidationError[]; value?: UpdateServicePriceDto } => {
  const errors: FieldValidationError[] = [];
  const body = (data || {}) as Record<string, unknown>;
  const price = Number(body.price);

  if (body.price === undefined || isNaN(price) || price <= 0) {
    errors.push({ field: "price", message: "Price must be a valid positive number" });
  }

  if (errors.length > 0) return { errors };
  return { value: { price } };
};
