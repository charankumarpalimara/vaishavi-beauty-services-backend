import { FieldValidationError } from "../../errors/validationError.js";

export interface AdminLoginDto {
  username?: string;
  phone?: string;
  password: string;
}

export interface UserLoginDto {
  phone: string;
  name?: string;
}

export const validateAdminLogin = (data: unknown): { errors?: FieldValidationError[]; value?: AdminLoginDto } => {
  const errors: FieldValidationError[] = [];
  const body = (data || {}) as Record<string, unknown>;

  const identifier = body.username || body.phone;
  if (!identifier || typeof identifier !== "string" || identifier.trim().length === 0) {
    errors.push({ field: "username", message: "Username or phone number is required" });
  }

  if (!body.password || typeof body.password !== "string" || body.password.length === 0) {
    errors.push({ field: "password", message: "Password is required" });
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    value: {
      username: typeof body.username === "string" ? body.username.trim() : undefined,
      phone: typeof body.phone === "string" ? body.phone.trim() : undefined,
      password: String(body.password),
    },
  };
};

export const validateUserLogin = (data: unknown): { errors?: FieldValidationError[]; value?: UserLoginDto } => {
  const errors: FieldValidationError[] = [];
  const body = (data || {}) as Record<string, unknown>;

  if (!body.phone || typeof body.phone !== "string" || body.phone.trim().length < 8) {
    errors.push({ field: "phone", message: "A valid mobile phone number is required" });
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    value: {
      phone: (body.phone as string).trim(),
      name: typeof body.name === "string" ? body.name.trim() : undefined,
    },
  };
};
