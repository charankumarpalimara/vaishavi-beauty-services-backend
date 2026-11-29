import config from "../../config/env.config.js";
import { AdminLoginDto, UserLoginDto } from "./auth.dto.js";
import { generateToken } from "../../utils/token.js";
import { UnauthorizedError } from "../../errors/unauthorizedError.js";
import { AuthUserPayload } from "../../types/auth.types.js";
import { adminRepository, IAdminRepository } from "../admin/admin.repository.js";
import { userRepository, IUserRepository } from "../users/users.repository.js";
import { UserEntity } from "../users/users.entity.js";

export interface LoginResult {
  token: string;
  user: AuthUserPayload;
  expiresIn: string;
}

export class AuthService {
  constructor(
    private readonly adminRepo: IAdminRepository = adminRepository,
    private readonly userRepo: IUserRepository = userRepository
  ) {}

  public async adminLogin(dto: AdminLoginDto): Promise<LoginResult> {
    const identifier = (dto.username || dto.phone || "").trim();
    if (!identifier) {
      throw new UnauthorizedError("Username or phone is required for admin login");
    }

    // 1. Look up in Admin Model / Repository
    let admin = await this.adminRepo.findByUsername(identifier);
    if (!admin) {
      admin = await this.adminRepo.findByPhone(identifier);
    }

    if (!admin) {
      throw new UnauthorizedError("Administrator account not found");
    }

    // 2. Validate Password
    let isPasswordMatch = false;
    if ("comparePassword" in admin && typeof admin.comparePassword === "function") {
      isPasswordMatch = await admin.comparePassword(dto.password);
    } else {
      isPasswordMatch = admin.password === dto.password;
    }

    if (!isPasswordMatch) {
      throw new UnauthorizedError("Invalid administrator credentials");
    }

    // 3. Update last login timestamp
    await this.adminRepo.update(admin.id, { lastLogin: new Date().toISOString() });

    const payload: AuthUserPayload = {
      id: admin.id,
      username: admin.username,
      phone: admin.phone,
      name: admin.name,
      role: "admin",
    };

    const token = generateToken(payload);

    return {
      token,
      user: payload,
      expiresIn: config.JWT_EXPIRES_IN,
    };
  }

  public async userLogin(dto: UserLoginDto): Promise<LoginResult> {
    const cleanPhone = dto.phone.trim();

    // 1. Look up in User Model / Repository (by phone, +91 phone, or email)
    let user = await this.userRepo.findByPhone(cleanPhone);

    // If user exists, but name in DB was default "Valued Customer" and a real name was provided
    if (user && dto.name && dto.name.trim().length > 0 && dto.name.trim() !== "Valued Customer") {
      if (user.name === "Valued Customer" || !user.name) {
        const updated = await this.userRepo.update(user.id, { name: dto.name.trim() });
        if (updated) {
          user = updated;
        }
      }
    }

    // 2. If user does not exist in DB yet, auto-register them
    if (!user) {
      const digits = cleanPhone.replace(/\D/g, "");
      const normalizedPhone =
        digits.length === 10 ? digits : digits.length > 10 ? digits.slice(-10) : cleanPhone;

      const newUser: UserEntity = {
        id: `usr-${Date.now()}`,
        name:
          dto.name && dto.name.trim().length > 0 && dto.name.trim() !== "Valued Customer"
            ? dto.name.trim()
            : "Valued Customer",
        phone: normalizedPhone,
        role: "user",
        isActive: true,
      };
      user = await this.userRepo.create(newUser);
    }

    const payload: AuthUserPayload = {
      id: user.id,
      username: user.phone,
      phone: user.phone,
      name: user.name,
      role: "user",
    };

    const token = generateToken(payload);

    return {
      token,
      user: payload,
      expiresIn: config.JWT_EXPIRES_IN,
    };
  }
}

export const authService = new AuthService();
