import { Request, Response } from "express";
import { BookingsService, bookingsService } from "./bookings.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { FilterBookingsDto, CreateBookingDto, UpdateBookingStatusDto } from "./bookings.dto.js";

export class BookingsController {
  constructor(private readonly service: BookingsService = bookingsService) { }

  public getAllBookings = async (req: Request, res: Response): Promise<Response> => {
    const filter: FilterBookingsDto = {
      status: typeof req.query.status === "string" ? req.query.status : undefined,
      type: typeof req.query.type === "string" ? req.query.type : undefined,
      search: typeof req.query.search === "string" ? req.query.search : undefined,
    };

    const bookings = await this.service.getAllBookings(filter);
    return ApiResponse.success(res, bookings);
  };

  public getBookingById = async (req: Request, res: Response): Promise<Response> => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const booking = await this.service.getBookingById(id);
    return ApiResponse.success(res, booking);
  };

  public createBooking = async (req: Request, res: Response): Promise<Response> => {
    const dto: CreateBookingDto = req.body;
    const newBooking = await this.service.createBooking(dto);
    return ApiResponse.created(res, newBooking);
  };

  public updateBookingStatus = async (req: Request, res: Response): Promise<Response> => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { status }: UpdateBookingStatusDto = req.body;
    const updatedBooking = await this.service.updateBookingStatus(id, status);
    return ApiResponse.success(res, updatedBooking);
  };
}

export const bookingsController = new BookingsController();
