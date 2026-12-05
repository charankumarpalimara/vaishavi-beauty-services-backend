import { Request, Response } from "express";
import { bookingService } from "../../services/booking.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const adminBookingController = {
  async getBookings(req: Request, res: Response) {
    const { page, limit, status, search, q, type, sortOrder } =
      req.query as Record<string, string | undefined>;
    const result = await bookingService.getBookings({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      status,
      search: search || q,
      type,
      sortOrder,
    });
    return ApiResponse.success(res, result.bookings, {
      meta: {
        pagination: result.pagination,
        stats: result.stats,
      },
    });
  },

  async getBookingById(req: Request, res: Response) {
    const id = req.params.id as string;
    const booking = await bookingService.getBookingById(id);
    return ApiResponse.success(res, booking);
  },

  async createBooking(req: Request, res: Response) {
    const created = await bookingService.createBooking({
      ...req.body,
      status: req.body?.status || "Confirmed",
    });
    return ApiResponse.created(res, created, {
      message: "Appointment created successfully.",
    });
  },

  async updateBookingStatus(req: Request, res: Response) {
    const id = req.params.id as string;
    const { status } = req.body;
    const updated = await bookingService.updateBookingStatus(id, status);
    return ApiResponse.success(res, updated, {
      message: `Booking status updated to ${status}`,
    });
  },

  async deleteBooking(req: Request, res: Response) {
    const id = req.params.id as string;
    const deleted = await bookingService.deleteBooking(id);
    return ApiResponse.success(res, deleted, {
      message: "Booking deleted successfully.",
    });
  },
};

export default adminBookingController;
