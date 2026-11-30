import { Request, Response } from "express";
import { bookingService } from "../../services/booking.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const adminBookingController = {
  async getBookings(req: Request, res: Response) {
    const { status, search, type } = req.query as Record<string, string>;
    const bookings = await bookingService.getBookings({ status, search, type });
    return ApiResponse.success(res, bookings);
  },

  async getBookingById(req: Request, res: Response) {
    const id = req.params.id as string;
    const booking = await bookingService.getBookingById(id);
    return ApiResponse.success(res, booking);
  },

  async updateBookingStatus(req: Request, res: Response) {
    const id = req.params.id as string;
    const { status } = req.body;
    const updated = await bookingService.updateBookingStatus(id, status);
    return ApiResponse.success(res, updated, { message: `Booking status updated to ${status}` });
  },
};

export default adminBookingController;
