import { UserEntity } from "./users.entity.js";
import { UserModel, UserDocument } from "./users.model.js";
import { isDatabaseConnected } from "../../config/database.js";

export interface IUserRepository {
  findByPhone(phone: string): Promise<UserDocument | UserEntity | null>;
  findById(id: string): Promise<UserDocument | UserEntity | null>;
  create(user: UserEntity): Promise<UserEntity>;
  update(id: string, updates: Partial<UserEntity>): Promise<UserEntity | null>;
  findAll(): Promise<UserEntity[]>;
}

export class MongoUserRepository implements IUserRepository {
  private fallbackMemory: UserEntity[] = [
    {
      id: "usr-demo",
      name: "Pooja Reddy",
      phone: "9876543210",
      email: "pooja.reddy@example.com",
      address: "Flat 304, Block B, KCR Double Bed Rooms, Bahadurpally",
      notes: "Sensitive skin, box pleat draping preference",
      role: "user",
      isActive: true,
    },
  ];

  public async findByPhone(phone: string): Promise<UserDocument | UserEntity | null> {
    const cleanPhone = phone.trim();
    if (!cleanPhone) return null;

    const isEmail = cleanPhone.includes("@");
    const digits = cleanPhone.replace(/\D/g, "");
    const core10 = digits.length >= 10 ? digits.slice(-10) : digits;

    if (isDatabaseConnected()) {
      if (isEmail) {
        return UserModel.findOne({ email: cleanPhone.toLowerCase() });
      }

      const orConditions: Array<Record<string, unknown>> = [
        { phone: cleanPhone },
      ];

      if (core10.length >= 8) {
        orConditions.push(
          { phone: core10 },
          { phone: `+91${core10}` },
          { phone: `+91 ${core10}` },
          { phone: `0${core10}` },
          { phone: new RegExp(`${core10}$`) }
        );
      }

      return UserModel.findOne({ $or: orConditions });
    }

    const item = this.fallbackMemory.find((u) => {
      if (isEmail) {
        return u.email?.toLowerCase() === cleanPhone.toLowerCase();
      }
      const uDigits = u.phone.replace(/\D/g, "");
      return (
        u.phone === cleanPhone ||
        (core10.length >= 8 && (uDigits.endsWith(core10) || core10.endsWith(uDigits)))
      );
    });
    return item ? { ...item } : null;
  }

  public async findById(id: string): Promise<UserDocument | UserEntity | null> {
    if (isDatabaseConnected()) {
      return UserModel.findOne({ id });
    }
    const item = this.fallbackMemory.find((u) => u.id === id);
    return item ? { ...item } : null;
  }

  public async create(user: UserEntity): Promise<UserEntity> {
    if (isDatabaseConnected()) {
      const doc = await UserModel.create(user);
      return doc.toJSON() as UserEntity;
    }
    this.fallbackMemory.push(user);
    return { ...user };
  }

  public async update(id: string, updates: Partial<UserEntity>): Promise<UserEntity | null> {
    if (isDatabaseConnected()) {
      const doc = await UserModel.findOneAndUpdate(
        { id },
        { $set: updates },
        { new: true }
      ).lean();
      if (!doc) return null;
      return {
        id: doc.id,
        name: doc.name,
        phone: doc.phone,
        email: doc.email,
        address: doc.address,
        notes: doc.notes,
        photoUrl: doc.photoUrl,
        role: "user",
        isActive: doc.isActive,
      };
    }

    const index = this.fallbackMemory.findIndex((u) => u.id === id);
    if (index === -1) return null;
    this.fallbackMemory[index] = { ...this.fallbackMemory[index], ...updates };
    return { ...this.fallbackMemory[index] };
  }

  public async findAll(): Promise<UserEntity[]> {
    if (isDatabaseConnected()) {
      const docs = await UserModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((doc) => ({
        id: doc.id,
        name: doc.name,
        phone: doc.phone,
        email: doc.email,
        address: doc.address,
        notes: doc.notes,
        photoUrl: doc.photoUrl,
        role: "user",
        isActive: doc.isActive,
      }));
    }
    return [...this.fallbackMemory];
  }
}

export const userRepository = new MongoUserRepository();
