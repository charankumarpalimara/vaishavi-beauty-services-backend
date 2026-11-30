import { SlotModel, ISlotSettings } from "../models/index.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { BadRequestError } from "../errors/badRequestError.js";
import { NotFoundError } from "../errors/notFoundError.js";

export class SlotService {
  // 1. Get slot settings
  async getSlots() {
    ensureDatabaseConnected();
    const slots = await SlotModel.findOne().lean();
    if (!slots) {
      throw new NotFoundError("Slot settings not configured in database");
    }
    return slots;
  }

  // 2. Update slot settings (admin)
  async updateSlots(updates: Partial<ISlotSettings>) {
    ensureDatabaseConnected();
    return SlotModel.findOneAndUpdate({}, updates, {
      new: true,
      upsert: true,
    }).lean();
  }

  // 3. Block or unblock date (admin)
  async blockDate(date: string, isBlocked: boolean) {
    ensureDatabaseConnected();
    if (!date) {
      throw new BadRequestError("Date is required");
    }

    const settings = await SlotModel.findOne();
    if (!settings) {
      throw new NotFoundError("Slot settings not configured in database");
    }

    let blocked = settings.blockedDates || [];
    if (isBlocked && !blocked.includes(date)) {
      blocked.push(date);
    } else if (!isBlocked) {
      blocked = blocked.filter((d: string) => d !== date);
    }
    settings.blockedDates = blocked;
    await settings.save();
    return { blockedDates: blocked, isBlocked };
  }

  // 4. Check date availability (client/public)
  async getAvailability(dateStr: string) {
    ensureDatabaseConnected();
    const slots = await SlotModel.findOne().lean();
    const blockedDates = slots?.blockedDates || [];

    const isBlocked = blockedDates.includes(dateStr);
    return {
      date: dateStr,
      isAvailable: !isBlocked,
      blockedDates,
    };
  }
}

export const slotService = new SlotService();
