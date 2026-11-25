import { BookingRecord } from "./bookings.entity.js";
import { FilterBookingsDto } from "./bookings.dto.js";
import { BookingModel } from "./bookings.model.js";
import { INITIAL_BOOKINGS } from "../../data/mockData.js";
import { isDatabaseConnected } from "../../config/database.js";
import logger from "../../utils/logger.js";

export interface IBookingRepository {
  findAll(filter?: FilterBookingsDto): Promise<BookingRecord[]>;
  findById(id: string): Promise<BookingRecord | null>;
  create(booking: BookingRecord): Promise<BookingRecord>;
  update(id: string, updates: Partial<BookingRecord>): Promise<BookingRecord | null>;
  delete(id: string): Promise<boolean>;
}

export class MongoBookingRepository implements IBookingRepository {
  private fallbackMemory: BookingRecord[] = [...INITIAL_BOOKINGS];
  private isSeeded = false;

  private async ensureSeeded(): Promise<void> {
    if (!this.isSeeded && isDatabaseConnected()) {
      try {
        const count = await BookingModel.countDocuments();
        if (count === 0) {
          await BookingModel.insertMany(INITIAL_BOOKINGS);
          logger.info(`🌱 Seeded ${INITIAL_BOOKINGS.length} initial bookings into MongoDB.`);
        }
        this.isSeeded = true;
      } catch (err) {
        logger.warn("Could not check/seed bookings in MongoDB:", err);
      }
    }
  }

  public async findAll(filter?: FilterBookingsDto): Promise<BookingRecord[]> {
    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      const query: Record<string, unknown> = {};

      if (filter?.status && filter.status !== "all") {
        query.status = { $regex: new RegExp(`^${filter.status}$`, "i") };
      }

      if (filter?.type && filter.type !== "all") {
        query.serviceType = filter.type;
      }

      if (filter?.search) {
        const q = filter.search;
        query.$or = [
          { clientName: { $regex: q, $options: "i" } },
          { phone: { $regex: q, $options: "i" } },
          { id: { $regex: q, $options: "i" } },
          { address: { $regex: q, $options: "i" } },
        ];
      }

      const docs = await BookingModel.find(query).sort({ createdAt: -1 }).lean();
      return docs.map((doc) => ({
        id: doc.id,
        clientName: doc.clientName,
        phone: doc.phone,
        altPhone: doc.altPhone,
        serviceType: doc.serviceType as BookingRecord["serviceType"],
        address: doc.address,
        date: doc.date,
        timeSlot: doc.timeSlot,
        services: doc.services,
        totalAmount: doc.totalAmount,
        status: doc.status as BookingRecord["status"],
        notes: doc.notes,
        createdAt: doc.createdAt,
      }));
    }

    // In-memory fallback
    let result = [...this.fallbackMemory];
    if (filter?.status && filter.status !== "all") {
      result = result.filter((b) => b.status.toLowerCase() === filter.status!.toLowerCase());
    }
    if (filter?.type && filter.type !== "all") {
      result = result.filter((b) => b.serviceType === filter.type);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      result = result.filter(
        (b) =>
          b.clientName.toLowerCase().includes(q) ||
          b.phone.includes(q) ||
          b.id.toLowerCase().includes(q) ||
          b.address.toLowerCase().includes(q)
      );
    }
    return result;
  }

  public async findById(id: string): Promise<BookingRecord | null> {
    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      const doc = await BookingModel.findOne({ id }).lean();
      if (!doc) return null;
      return {
        id: doc.id,
        clientName: doc.clientName,
        phone: doc.phone,
        altPhone: doc.altPhone,
        serviceType: doc.serviceType as BookingRecord["serviceType"],
        address: doc.address,
        date: doc.date,
        timeSlot: doc.timeSlot,
        services: doc.services,
        totalAmount: doc.totalAmount,
        status: doc.status as BookingRecord["status"],
        notes: doc.notes,
        createdAt: doc.createdAt,
      };
    }

    const item = this.fallbackMemory.find((b) => b.id === id);
    return item ? { ...item } : null;
  }

  public async create(booking: BookingRecord): Promise<BookingRecord> {
    if (isDatabaseConnected()) {
      const doc = await BookingModel.create(booking);
      const json = doc.toJSON() as BookingRecord;
      return json;
    }

    this.fallbackMemory.unshift(booking);
    return { ...booking };
  }

  public async update(id: string, updates: Partial<BookingRecord>): Promise<BookingRecord | null> {
    if (isDatabaseConnected()) {
      const doc = await BookingModel.findOneAndUpdate(
        { id },
        { $set: updates },
        { new: true }
      ).lean();

      if (!doc) return null;
      return {
        id: doc.id,
        clientName: doc.clientName,
        phone: doc.phone,
        altPhone: doc.altPhone,
        serviceType: doc.serviceType as BookingRecord["serviceType"],
        address: doc.address,
        date: doc.date,
        timeSlot: doc.timeSlot,
        services: doc.services,
        totalAmount: doc.totalAmount,
        status: doc.status as BookingRecord["status"],
        notes: doc.notes,
        createdAt: doc.createdAt,
      };
    }

    const index = this.fallbackMemory.findIndex((b) => b.id === id);
    if (index === -1) return null;

    this.fallbackMemory[index] = {
      ...this.fallbackMemory[index],
      ...updates,
    };
    return { ...this.fallbackMemory[index] };
  }

  public async delete(id: string): Promise<boolean> {
    if (isDatabaseConnected()) {
      const result = await BookingModel.deleteOne({ id });
      return (result.deletedCount ?? 0) > 0;
    }

    const initialLen = this.fallbackMemory.length;
    this.fallbackMemory = this.fallbackMemory.filter((b) => b.id !== id);
    return this.fallbackMemory.length < initialLen;
  }
}

export const bookingRepository = new MongoBookingRepository();
