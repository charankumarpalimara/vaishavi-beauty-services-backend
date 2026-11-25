import { Request, Response } from "express";
import { SlotsService, slotsService } from "./slots.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { UpdateSlotSettingsDto, ToggleDateBlockDto } from "./slots.dto.js";

export class SlotsController {
  constructor(private readonly service: SlotsService = slotsService) {}

  // GET /api/slots - Public / User slot settings overview
  public getSettings = async (_req: Request, res: Response): Promise<Response> => {
    const settings = await this.service.getSettings();
    return ApiResponse.success(res, settings);
  };

  // 🌟 User / Client Endpoint: GET /api/slots/availability?date=YYYY-MM-DD
  // Returns real-time free and booked slots calculated for any date
  public getAvailability = async (req: Request, res: Response): Promise<Response> => {
    const dateParam = (req.query.date as string) || new Date().toISOString().split("T")[0];
    const availability = await this.service.getAvailabilityForDate(dateParam);
    return ApiResponse.success(res, availability);
  };

  // 🔒 Admin Endpoint: PATCH /api/slots/admin or /api/slots
  public updateSettings = async (req: Request, res: Response): Promise<Response> => {
    const dto: UpdateSlotSettingsDto = req.body;
    const updated = await this.service.updateSettings(dto);
    return ApiResponse.success(res, updated, { message: "Schedule settings updated successfully" });
  };

  // 🔒 Admin Endpoint: POST /api/slots/admin/block-date - Toggle block on a date
  public toggleBlockDate = async (req: Request, res: Response): Promise<Response> => {
    const { date, reason }: ToggleDateBlockDto = req.body;
    const result = await this.service.toggleBlockDate(date, reason);
    return ApiResponse.success(res, result, {
      message: result.isBlocked ? `Date ${date} blocked successfully` : `Date ${date} unblocked`,
    });
  };
}

export const slotsController = new SlotsController();
