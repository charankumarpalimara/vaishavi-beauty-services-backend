import bcrypt from "bcryptjs";
import crypto from "crypto";
import { AdminModel, UserModel, IUser } from "../models/index.js";
import { generateToken } from "../utils/token.js";
import { ensureDatabaseConnected } from "../config/database.js";
import config from "../config/env.config.js";
import { logger } from "../utils/logger.js";
import { UnauthorizedError } from "../errors/unauthorizedError.js";
import { ForbiddenError } from "../errors/forbiddenError.js";
import { BadRequestError } from "../errors/badRequestError.js";
import { NotFoundError } from "../errors/notFoundError.js";

export const cleanPhoneNum = (phone: string): string => {
  return (phone || "").replace(/^\+91/, "").replace(/[^0-9]/g, "");
};

export class AuthService {
  // 1. Admin Login (username + required password)
  async adminLogin(username: string, password: string) {
    ensureDatabaseConnected();
    const cleanUsername = (username || "").trim().toLowerCase();
    const cleanPassword = (password || "").trim();

    if (!cleanUsername || !cleanPassword) {
      throw new BadRequestError("Username and password are required.");
    }

    const admin = await AdminModel.findOne({ username: cleanUsername });
    if (!admin) {
      throw new UnauthorizedError("Invalid admin credentials.");
    }

    const isMatch = await admin.comparePassword(cleanPassword);
    if (!isMatch) {
      throw new UnauthorizedError("Invalid admin credentials.");
    }

    admin.lastLogin = new Date().toISOString();
    await admin.save().catch(() => null);

    const token = generateToken({
      id: admin.id,
      username: admin.username,
      role: "admin",
      name: admin.name,
      phone: admin.phone,
    });

    return {
      token,
      user: {
        id: admin.id,
        username: admin.username,
        role: "admin",
        name: admin.name,
        phone: admin.phone,
      },
      expiresIn: config.JWT_EXPIRES_IN,
    };
  }

  // 2. Client Login (email or phone + required password)
  async userLogin(identifier: string, password: string) {
    ensureDatabaseConnected();
    const rawId = (identifier || "").trim();
    const cleanPassword = (password || "").trim();

    if (!rawId) {
      throw new BadRequestError("Please enter your email address or mobile number.");
    }

    if (!cleanPassword) {
      throw new BadRequestError("Password is required.");
    }

    if (cleanPassword.length < 6) {
      throw new BadRequestError("Password must be at least 6 characters.");
    }

    const isEmail = rawId.includes("@");
    let query: Record<string, unknown>;

    if (isEmail) {
      const cleanEmail = rawId.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        throw new BadRequestError("Please enter a valid email address.");
      }
      query = { email: cleanEmail };
    } else {
      const cleanPhone = cleanPhoneNum(rawId);
      if (!cleanPhone || cleanPhone.length < 10) {
        throw new BadRequestError("Please enter a valid 10-digit mobile number or email address.");
      }
      query = {
        $or: [
          { phone: cleanPhone },
          { phone: `+91${cleanPhone}` },
          { phone: `+91 ${cleanPhone}` },
        ],
      };
    }

    const user = await UserModel.findOne(query);

    if (!user) {
      throw new UnauthorizedError(
        "No account found for this email or mobile number. Please register first."
      );
    }

    if (!user.password) {
      throw new UnauthorizedError(
        "No password set for this account. Please register to set a password."
      );
    }

    const isMatch = await user.comparePassword(cleanPassword);
    if (!isMatch) {
      throw new UnauthorizedError("Incorrect password. Please try again.");
    }

    if (user.isActive === false) {
      throw new ForbiddenError(
        "Your account has been deactivated. Please contact support."
      );
    }

    const payload = {
      id: user.id,
      username: user.phone,
      phone: user.phone,
      email: user.email,
      address: user.address,
      name: user.name,
      role: "user" as const,
    };

    const token = generateToken(payload);

    return {
      token,
      user: payload,
      expiresIn: config.JWT_EXPIRES_IN,
    };
  }

  // 3. Explicit Customer Registration (phone + required password)
  async userRegister(data: {
    name?: string;
    phone: string;
    password: string;
    email?: string;
    address?: string;
    notes?: string;
  }) {
    ensureDatabaseConnected();
    const cleanPhone = cleanPhoneNum(data.phone || "");
    const cleanPassword = (data.password || "").trim();

    if (!cleanPhone || cleanPhone.length < 10) {
      throw new BadRequestError("Please enter a valid 10-digit mobile number.");
    }

    if (!cleanPassword || cleanPassword.length < 6) {
      throw new BadRequestError("Password must be at least 6 characters.");
    }

    const hashedPassword = await bcrypt.hash(cleanPassword, 10);

    let user = await UserModel.findOne({
      $or: [
        { phone: cleanPhone },
        { phone: `+91${cleanPhone}` },
      ],
    });

    if (user) {
      user.name = (data.name || "").trim() || user.name;
      user.password = hashedPassword;
      if (data.email) user.email = data.email.trim().toLowerCase();
      if (data.address) user.address = data.address.trim();
      if (data.notes) user.notes = data.notes.trim();
      await user.save();
    } else {
      user = await UserModel.create({
        id: `usr-${Date.now()}`,
        name: (data.name || "").trim() || "Valued Customer",
        phone: cleanPhone,
        password: hashedPassword,
        email: data.email ? data.email.trim().toLowerCase() : undefined,
        address: data.address ? data.address.trim() : "",
        notes: data.notes ? data.notes.trim() : "",
        role: "user",
        isActive: true,
      });
    }

    const payload = {
      id: user.id,
      username: user.phone,
      phone: user.phone,
      name: user.name,
      role: "user" as const,
    };

    const token = generateToken(payload);

    return {
      token,
      user: payload,
      expiresIn: config.JWT_EXPIRES_IN,
    };
  }

  private async findUserByIdentifier(identifier: string) {
    const rawId = (identifier || "").trim();
    if (!rawId) {
      throw new BadRequestError("Please enter your email address or mobile number.");
    }

    const isEmail = rawId.includes("@");
    let query: Record<string, unknown>;

    if (isEmail) {
      const cleanEmail = rawId.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        throw new BadRequestError("Please enter a valid email address.");
      }
      query = { email: cleanEmail };
    } else {
      const cleanPhone = cleanPhoneNum(rawId);
      if (!cleanPhone || cleanPhone.length < 10) {
        throw new BadRequestError(
          "Please enter a valid 10-digit mobile number or email address."
        );
      }
      query = {
        $or: [
          { phone: cleanPhone },
          { phone: `+91${cleanPhone}` },
          { phone: `+91 ${cleanPhone}` },
        ],
      };
    }

    return UserModel.findOne(query);
  }

  private hashOtp(otp: string): string {
    return crypto.createHash("sha256").update(otp).digest("hex");
  }

  private validateResetOtp(
    user: { resetPasswordOtp?: string; resetPasswordOtpExpiresAt?: Date },
    otp: string
  ) {
    const cleanOtp = (otp || "").trim();
    if (!cleanOtp || !/^\d{6}$/.test(cleanOtp)) {
      throw new BadRequestError("Please enter a valid 6-digit OTP.");
    }
    if (!user.resetPasswordOtp || !user.resetPasswordOtpExpiresAt) {
      throw new BadRequestError("No active reset OTP found. Please request a new OTP.");
    }
    if (new Date(user.resetPasswordOtpExpiresAt).getTime() < Date.now()) {
      throw new BadRequestError("OTP has expired. Please request a new OTP.");
    }
    if (user.resetPasswordOtp !== this.hashOtp(cleanOtp)) {
      throw new BadRequestError("Invalid OTP. Please check and try again.");
    }
  }

  // 4. Forgot Password - Generate & store 6-digit reset OTP
  async forgotPassword(identifier: string) {
    ensureDatabaseConnected();
    const user = await this.findUserByIdentifier(identifier);
    if (!user) {
      throw new NotFoundError(
        "No account found for this email or mobile number. Please register first."
      );
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const expiresInMinutes = 10;
    user.resetPasswordOtp = this.hashOtp(otp);
    user.resetPasswordOtpExpiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);
    await user.save();

    logger.info(
      `[AUTH] Password reset OTP generated for user ${user.id} (${user.phone}): ${otp}`
    );

    const maskedPhone =
      user.phone && user.phone.length >= 4
        ? `${"*".repeat(Math.max(0, user.phone.length - 4))}${user.phone.slice(-4)}`
        : user.phone;

    return {
      identifier: identifier.trim(),
      maskedPhone,
      expiresInMinutes,
      ...(config.isProduction ? {} : { devOtp: otp }),
    };
  }

  // 5. Verify Reset OTP
  async verifyResetOtp(identifier: string, otp: string) {
    ensureDatabaseConnected();
    const user = await this.findUserByIdentifier(identifier);
    if (!user) {
      throw new NotFoundError("No account found for this email or mobile number.");
    }

    this.validateResetOtp(user, otp);
    return { verified: true };
  }

  // 6. Reset Password using OTP
  async resetPassword(identifier: string, otp: string, newPassword: string) {
    ensureDatabaseConnected();
    const cleanNewPassword = (newPassword || "").trim();
    if (!cleanNewPassword) {
      throw new BadRequestError("New password is required.");
    }
    if (cleanNewPassword.length < 6) {
      throw new BadRequestError("New password must be at least 6 characters.");
    }

    const user = await this.findUserByIdentifier(identifier);
    if (!user) {
      throw new NotFoundError("No account found for this email or mobile number.");
    }

    this.validateResetOtp(user, otp);

    user.password = await bcrypt.hash(cleanNewPassword, 10);
    user.resetPasswordOtp = undefined;
    user.resetPasswordOtpExpiresAt = undefined;
    await user.save();

    return {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
    };
  }
}

export const authService = new AuthService();
