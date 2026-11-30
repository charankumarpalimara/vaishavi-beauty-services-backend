import { Request, Response } from "express";
import { slotService } from "../../services/slot.service.js";
import { ApiResponse } from "../../utils/apiResponse.js";

export const adminSlotController = {
  async getSlots(_req: Request, res: Response) {
    const slots = await slotService.getSlots();
    return ApiResponse.success(res, slots);
  },

  async updateSlots(req: Request, res: Response) {
    const updates = req.body;
    const updated = await slotService.updateSlots(updates);
    return ApiResponse.success(res, updated, { message: "Slot settings updated successfully" });
  },

  async blockDate(req: Request, res: Response) {
    const { date, isBlocked, reason } = req.body;
    const result = await slotService.blockDate(date, isBlocked ?? true, reason);
    return ApiResponse.success(res, result);
  },
};

export default adminSlotController;
