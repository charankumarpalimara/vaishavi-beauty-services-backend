import { BookingModel, IBooking } from "../models/index.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { NotFoundError } from "../errors/notFoundError.js";
import { cleanPhoneNum } from "./auth.service.js";

export interface BookingFilter {
  status?: string;
  type?: string;
  search?: string;
}

export class BookingService {
  // 1. Get all bookings with filtering (admin)
  async getBookings(filter: BookingFilter = {}) {
    ensureDatabaseConnected();
    const { status, type, search } = filter;

    const query: Record<string, unknown> = {};
    if (status && status !== "all") {
      query.status = { $regex: new RegExp(`^${status}$`, "i") };
    }
    if (type && type !== "all") {
      query.serviceType = type;
    }
    if (search) {
      query.$or = [
        { clientName: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { id: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
      ];
    }
    return BookingModel.find(query).sort({ createdAt: -1 }).lean();
  }

  // 2. Get booking by ID
  async getBookingById(id: string) {
    ensureDatabaseConnected();
    const booking = await BookingModel.findOne({ id }).lean();
    if (!booking) throw new NotFoundError("Booking not found");
    return booking;
  }

  // 3. Create appointment (client/public)
  async createBooking(data: Partial<IBooking> & { name?: string; price?: number }) {
    ensureDatabaseConnected();
    const phone = cleanPhoneNum(data.phone || "");

    const newBooking: IBooking = {
      id: `bk-${Date.now()}`,
      userId: data.userId,
      clientName: data.clientName || data.name || "Customer",
      phone,
      altPhone: data.altPhone,
      serviceType: data.serviceType || "home",
      address: data.address || "Bahadurpally",
      date: data.date || "Today",
      timeSlot: data.timeSlot || "10:00 AM - 12:00 PM",
      services: Array.isArray(data.services) ? data.services : [],
      totalAmount: Number(data.totalAmount || data.price || 0),
      status: "Pending",
      notes: data.notes,
      createdAt: new Date().toISOString(),
    };

    const created = await BookingModel.create(newBooking);
    return created.toJSON();
  }

  // 4. Update booking status (admin)
  async updateBookingStatus(id: string, status: string) {
    ensureDatabaseConnected();
    const updated = await BookingModel.findOneAndUpdate(
      { id },
      { status },
      { new: true }
    ).lean();
    if (!updated) throw new NotFoundError("Booking not found");
    return updated;
  }

  // 5. Get user's own bookings strictly by authenticated userId (and phone fallback for legacy records)
  async getUserBookings(userId?: string, phone?: string) {
    ensureDatabaseConnected();
    const clean = cleanPhoneNum(phone || "");

    const orConditions: Record<string, unknown>[] = [];
    if (userId) orConditions.push({ userId });
    if (clean) orConditions.push({ phone: { $regex: clean } });

    if (orConditions.length === 0) {
      return [];
    }

    const query = orConditions.length === 1 ? orConditions[0] : { $or: orConditions };
    return BookingModel.find(query).sort({ createdAt: -1 }).lean();
  }
}

export const bookingService = new BookingService();
