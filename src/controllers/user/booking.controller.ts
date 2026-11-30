import { Request, Response } from "express";
import { bookingService } from "../../services/booking.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { HttpStatus } from "../../constants/httpStatusCodes.js";
import { BadRequestError } from "../../errors/badRequestError.js";
import { UnauthorizedError } from "../../errors/unauthorizedError.js";

export const userBookingController = {
  async createBooking(req: Request, res: Response) {
    const booking = await bookingService.createBooking({
      ...req.body,
      userId: req.user?.id,
    });
    return ApiResponse.success(res, booking, {
      statusCode: HttpStatus.CREATED,
      message: "Doorstep appointment requested successfully.",
    });
  },

  async getMyBookings(req: Request, res: Response) {
    if (!req.user) {
      throw new UnauthorizedError("Authentication required.");
    }
    const bookings = await bookingService.getUserBookings(
      req.user.id,
      req.user.phone
    );
    return ApiResponse.success(res, bookings);
  },

  async getBookingById(req: Request, res: Response) {
    const bookingId = ((req.params.id as string) || "").trim();
    if (!bookingId) {
      throw new BadRequestError("Booking ID is required.");
    }
    const booking = await bookingService.getBookingById(bookingId);
    return ApiResponse.success(res, booking);
  },
};

export default userBookingController;
