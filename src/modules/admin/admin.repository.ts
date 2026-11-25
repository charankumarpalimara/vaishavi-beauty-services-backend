import bcrypt from "bcryptjs";
import { AdminEntity } from "./admin.entity.js";
import { AdminModel, AdminDocument } from "./admin.model.js";
import config from "../../config/env.config.js";
import { isDatabaseConnected } from "../../config/database.js";
import logger from "../../utils/logger.js";

export interface IAdminRepository {
  findByUsername(username: string): Promise<AdminDocument | AdminEntity | null>;
  findByPhone(phone: string): Promise<AdminDocument | AdminEntity | null>;
  findById(id: string): Promise<AdminDocument | AdminEntity | null>;
  create(admin: AdminEntity): Promise<AdminEntity>;
  update(id: string, updates: Partial<AdminEntity>): Promise<AdminEntity | null>;
}

export class MongoAdminRepository implements IAdminRepository {
  private fallbackMemory: AdminEntity[] = [];
  private isSeeded = false;

  constructor() {
    this.fallbackMemory = [
      {
        id: "admin-1",
        username: config.ADMIN_USERNAME,
        password: config.ADMIN_PASSWORD,
        name: "Anusha (Administrator)",
        phone: config.ADMIN_PHONE,
        role: "admin",
        isActive: true,
      },
    ];
  }

  private async ensureSeeded(): Promise<void> {
    if (!this.isSeeded && isDatabaseConnected()) {
      try {
        const existing = await AdminModel.findOne({
          $or: [{ username: config.ADMIN_USERNAME.toLowerCase() }, { phone: config.ADMIN_PHONE }],
        });

        if (!existing) {
          const hashedPassword = await bcrypt.hash(config.ADMIN_PASSWORD, 10);
          await AdminModel.create({
            id: "admin-1",
            username: config.ADMIN_USERNAME.toLowerCase(),
            password: hashedPassword,
            name: "Anusha (Administrator)",
            phone: config.ADMIN_PHONE,
            role: "admin",
            isActive: true,
          });
          logger.info(`🌱 Seeded default Administrator account (${config.ADMIN_USERNAME}) into MongoDB 'admins' collection.`);
        }
        this.isSeeded = true;
      } catch (err) {
        logger.warn("Could not check/seed admin in MongoDB:", err);
      }
    }
  }

  public async findByUsername(username: string): Promise<AdminDocument | AdminEntity | null> {
    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      return AdminModel.findOne({ username: username.toLowerCase().trim() });
    }

    const item = this.fallbackMemory.find((a) => a.username.toLowerCase() === username.toLowerCase().trim());
    return item ? { ...item } : null;
  }

  public async findByPhone(phone: string): Promise<AdminDocument | AdminEntity | null> {
    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      return AdminModel.findOne({ phone: phone.trim() });
    }

    const item = this.fallbackMemory.find((a) => a.phone.trim() === phone.trim());
    return item ? { ...item } : null;
  }

  public async findById(id: string): Promise<AdminDocument | AdminEntity | null> {
    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      return AdminModel.findOne({ id });
    }

    const item = this.fallbackMemory.find((a) => a.id === id);
    return item ? { ...item } : null;
  }

  public async create(admin: AdminEntity): Promise<AdminEntity> {
    if (isDatabaseConnected()) {
      const doc = await AdminModel.create(admin);
      return doc.toJSON() as AdminEntity;
    }

    this.fallbackMemory.push(admin);
    return { ...admin };
  }

  public async update(id: string, updates: Partial<AdminEntity>): Promise<AdminEntity | null> {
    if (isDatabaseConnected()) {
      const doc = await AdminModel.findOneAndUpdate(
        { id },
        { $set: updates },
        { new: true }
      ).lean();
      if (!doc) return null;
      return {
        id: doc.id,
        username: doc.username,
        password: doc.password,
        name: doc.name,
        phone: doc.phone,
        email: doc.email,
        role: "admin",
        isActive: doc.isActive,
        lastLogin: doc.lastLogin,
      };
    }

    const index = this.fallbackMemory.findIndex((a) => a.id === id);
    if (index === -1) return null;

    this.fallbackMemory[index] = { ...this.fallbackMemory[index], ...updates };
    return { ...this.fallbackMemory[index] };
  }
}

export const adminRepository = new MongoAdminRepository();
