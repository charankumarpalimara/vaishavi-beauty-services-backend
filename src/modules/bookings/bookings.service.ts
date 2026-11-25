import { IBookingRepository, bookingRepository } from "./bookings.repository.js";
import { CreateBookingDto, FilterBookingsDto } from "./bookings.dto.js";
import { BookingRecord, BookingStatus } from "./bookings.entity.js";
import { NotFoundError } from "../../errors/notFoundError.js";

export class BookingsService {
  constructor(private readonly repository: IBookingRepository = bookingRepository) {}

  public async getAllBookings(filter?: FilterBookingsDto): Promise<BookingRecord[]> {
    return this.repository.findAll(filter);
  }

  public async getBookingById(id: string): Promise<BookingRecord> {
    const booking = await this.repository.findById(id);
    if (!booking) {
      throw new NotFoundError(`Booking with ID '${id}' not found`);
    }
    return booking;
  }

  public async createBooking(dto: CreateBookingDto): Promise<BookingRecord> {
    const newBooking: BookingRecord = {
      id: `VB-${Math.floor(100 + Math.random() * 900)}`,
      clientName: dto.clientName,
      phone: dto.phone,
      altPhone: dto.altPhone,
      serviceType: dto.serviceType || "home",
      address: dto.address || "Bahadurpally",
      date: dto.date || "Today",
      timeSlot: dto.timeSlot || "10:00 AM - 12:00 PM",
      services: dto.services,
      totalAmount: dto.totalAmount || 0,
      status: "Pending",
      notes: dto.notes,
      createdAt: "Just now",
    };

    return this.repository.create(newBooking);
  }

  public async updateBookingStatus(id: string, status: BookingStatus): Promise<BookingRecord> {
    const updated = await this.repository.update(id, { status });
    if (!updated) {
      throw new NotFoundError(`Booking with ID '${id}' not found`);
    }
    return updated;
  }
}

export const bookingsService = new BookingsService();
