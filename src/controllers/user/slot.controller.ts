import { Request, Response } from "express";
import { slotService } from "../../services/slot.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const userSlotController = {
  async getSlots(_req: Request, res: Response) {
    const slots = await slotService.getSlots();
    return ApiResponse.success(res, slots);
  },

  async getAvailability(req: Request, res: Response) {
    const { date, startDate, days, month: qMonth, year: qYear } =
      req.query as Record<string, string>;
    const rawMonth = (req.params.month as string) || qMonth;
    const rawYear = (req.params.year as string) || qYear;

    // 1. Single date lookup (?date=YYYY-MM-DD)
    if (date) {
      const availability = await slotService.getAvailability(date);
      return ApiResponse.success(res, availability);
    }

    // 2. Specific month & year (?month=12&year=2026 or /:year/:month)
    if (rawMonth || rawYear) {
      const now = new Date();
      const monthNum = rawMonth ? Number(rawMonth) : now.getMonth() + 1;
      const yearNum = rawYear ? Number(rawYear) : now.getFullYear();
      const list = await slotService.getAvailabilityByMonth(monthNum, yearNum);
      return ApiResponse.success(res, list);
    }

    // 3. Default: release 1-month (30 days) date-wise availability list
    const list = await slotService.getAvailabilityList(
      startDate,
      days ? Number(days) : 30
    );
    return ApiResponse.success(res, list);
  },
};

export default userSlotController;
