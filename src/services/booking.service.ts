import { BookingModel, IBooking, TransactionModel, ITransaction } from "../models/index.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { NotFoundError } from "../errors/notFoundError.js";
import { cleanPhoneNum } from "./auth.service.js";

export interface BookingFilter {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  search?: string;
  sortOrder?: string;
}

export class BookingService {
  // 1. Get all bookings with pagination, filtering & stats (admin)
  async getBookings(filter: BookingFilter = {}) {
    ensureDatabaseConnected();
    const { status, type, search, sortOrder } = filter;
    const page = Math.max(1, Number(filter.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filter.limit) || 20));
    const skip = (page - 1) * limit;

    const query: Record<string, unknown> = {};
    if (status && status !== "all") {
      query.status = { $regex: new RegExp(`^${status}$`, "i") };
    }
    if (type && type !== "all") {
      query.serviceType = type;
    }
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = [
        { clientName: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped, $options: "i" } },
        { id: { $regex: escaped, $options: "i" } },
        { address: { $regex: escaped, $options: "i" } },
      ];
    }

    const sortDir = sortOrder?.toLowerCase() === "asc" ? 1 : -1;

    const [
      bookings,
      total,
      totalBookings,
      pendingCount,
      confirmedCount,
      completedCount,
      cancelledCount,
    ] = await Promise.all([
      BookingModel.find(query)
        .sort({ createdAt: sortDir })
        .skip(skip)
        .limit(limit)
        .lean(),
      BookingModel.countDocuments(query),
      BookingModel.countDocuments(),
      BookingModel.countDocuments({ status: { $regex: /^pending$/i } }),
      BookingModel.countDocuments({ status: { $regex: /^confirmed$/i } }),
      BookingModel.countDocuments({ status: { $regex: /^completed$/i } }),
      BookingModel.countDocuments({ status: { $regex: /^cancelled$/i } }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      stats: {
        totalBookings,
        pendingCount,
        confirmedCount,
        completedCount,
        cancelledCount,
      },
    };
  }

  // 2. Get booking by ID
  async getBookingById(id: string) {
    ensureDatabaseConnected();
    const booking = await BookingModel.findOne({ id }).lean();
    if (!booking) throw new NotFoundError("Booking not found");
    return booking;
  }

  // 3. Create appointment (client/public or admin) + linked transaction
  async createBooking(
    data: Partial<IBooking> & {
      name?: string;
      price?: number;
      paymentMethod?: ITransaction["paymentMethod"];
      paymentType?: ITransaction["paymentType"];
      paymentStatus?: ITransaction["status"];
      referenceNumber?: string;
    }
  ) {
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
      status: data.status || "Pending",
      notes: data.notes,
      createdAt: new Date().toISOString(),
    };

    const created = await BookingModel.create(newBooking);

    const serviceSummary =
      newBooking.services.map((s) => s.title).filter(Boolean).join(" + ") ||
      "Beauty Service";

    const transaction = await TransactionModel.create({
      id: `TXN-${Date.now()}`,
      bookingId: newBooking.id,
      userId: newBooking.userId,
      clientName: newBooking.clientName,
      phone: newBooking.phone,
      date: newBooking.date,
      time: newBooking.timeSlot,
      serviceSummary,
      amount: newBooking.totalAmount,
      paymentMethod: data.paymentMethod || "Cash",
      paymentType: data.paymentType || "Full Payment",
      status:
        data.paymentStatus ||
        (newBooking.status === "Completed" ? "Completed" : "Pending"),
      referenceNumber: data.referenceNumber,
      notes: newBooking.notes,
    });

    return {
      ...created.toJSON(),
      transactionId: transaction.id,
    };
  }

  // 4b. Delete booking (admin)
  async deleteBooking(id: string) {
    ensureDatabaseConnected();
    const deleted = await BookingModel.findOneAndDelete({ id }).lean();
    if (!deleted) throw new NotFoundError("Booking not found");
    return deleted;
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

    if (status === "Completed") {
      await TransactionModel.updateMany(
        { bookingId: id, status: "Pending" },
        { status: "Completed" }
      );
    }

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
