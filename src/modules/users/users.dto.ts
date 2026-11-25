import { FieldValidationError } from "../../errors/validationError.js";

export interface RegisterUserDto {
  name: string;
  phone: string;
  email?: string;
  password?: string;
  address?: string;
  notes?: string;
  photoUrl?: string;
}

export interface UpdateUserProfileDto {
  name?: string;
  email?: string;
  address?: string;
  notes?: string;
  photoUrl?: string;
}

export const validateRegisterUser = (data: unknown): { errors?: FieldValidationError[]; value?: RegisterUserDto } => {
  const errors: FieldValidationError[] = [];
  const body = (data || {}) as Record<string, unknown>;

  if (!body.phone || typeof body.phone !== "string" || body.phone.trim().length < 8) {
    errors.push({ field: "phone", message: "A valid phone number is required" });
  }

  if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
    errors.push({ field: "name", message: "Name is required" });
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    value: {
      name: (body.name as string).trim(),
      phone: (body.phone as string).trim(),
      email: typeof body.email === "string" ? body.email.trim() : undefined,
      password: typeof body.password === "string" ? body.password : undefined,
      address: typeof body.address === "string" ? body.address.trim() : undefined,
      notes: typeof body.notes === "string" ? body.notes.trim() : undefined,
      photoUrl: typeof body.photoUrl === "string" ? body.photoUrl.trim() : undefined,
    },
  };
};

export const validateUpdateUserProfile = (data: unknown): { errors?: FieldValidationError[]; value?: UpdateUserProfileDto } => {
  const body = (data || {}) as Record<string, unknown>;
  const value: UpdateUserProfileDto = {};

  if (body.name !== undefined) value.name = String(body.name).trim();
  if (body.email !== undefined) value.email = String(body.email).trim();
  if (body.address !== undefined) value.address = String(body.address).trim();
  if (body.notes !== undefined) value.notes = String(body.notes).trim();
  if (body.photoUrl !== undefined) value.photoUrl = String(body.photoUrl).trim();

  return { value };
};
