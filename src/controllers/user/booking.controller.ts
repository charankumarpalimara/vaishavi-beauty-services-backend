import { Request, Response } from "express";
import { bookingService } from "../../services/booking.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { HttpStatus } from "../../constants/httpStatusCodes.js";

export const userBookingController = {
  async createBooking(req: Request, res: Response) {
    const booking = await bookingService.createBooking(req.body);
    return ApiResponse.success(res, booking, {
      statusCode: HttpStatus.CREATED,
      message: "Doorstep appointment requested successfully.",
    });
  },

  async getMyBookings(req: Request, res: Response) {
    const phoneParam = (req.query.phone as string) || req.user?.phone;
    const bookings = await bookingService.getUserBookings(phoneParam);
    return ApiResponse.success(res, bookings);
  },
};

export default userBookingController;
