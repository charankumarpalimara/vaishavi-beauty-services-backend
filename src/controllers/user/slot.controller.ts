import { Request, Response } from "express";
import { slotService } from "../../services/slot.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const userSlotController = {
  async getSlots(_req: Request, res: Response) {
    const slots = await slotService.getSlots();
    return ApiResponse.success(res, slots);
  },

  async getAvailability(req: Request, res: Response) {
    const dateStr = (req.query.date as string) || new Date().toISOString().split("T")[0];
    const availability = await slotService.getAvailability(dateStr);
    return ApiResponse.success(res, availability);
  },
};

export default userSlotController;
