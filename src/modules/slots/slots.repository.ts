import { SlotAvailability, DayScheduleConfig, DaySlotItem } from "./slots.entity.js";
import { SlotModel } from "./slots.model.js";
import { INITIAL_SLOT_SETTINGS } from "../../data/mockData.js";
import { isDatabaseConnected } from "../../config/database.js";
import logger from "../../utils/logger.js";

export const DEFAULT_WEEKLY_SCHEDULE: DayScheduleConfig[] = [
  {
    day: "Monday",
    isOpen: true,
    startTime: "08:00 AM",
    endTime: "08:30 PM",
    maxBookingsPerSlot: 1,
    serviceTypes: "all",
    slots: [
      { id: "mon-1", timeRange: "08:00 AM - 10:00 AM", isActive: true, tag: "Early Morning" },
      { id: "mon-2", timeRange: "10:00 AM - 12:00 PM", isActive: true, tag: "Peak Hours" },
      { id: "mon-3", timeRange: "12:00 PM - 02:00 PM", isActive: true, tag: "Afternoon" },
      { id: "mon-4", timeRange: "02:00 PM - 04:00 PM", isActive: true, tag: "Afternoon" },
      { id: "mon-5", timeRange: "04:00 PM - 06:00 PM", isActive: true, tag: "Evening" },
      { id: "mon-6", timeRange: "06:00 PM - 08:30 PM", isActive: true, tag: "Night Glow" },
    ],
  },
  {
    day: "Tuesday",
    isOpen: true,
    startTime: "08:00 AM",
    endTime: "08:30 PM",
    maxBookingsPerSlot: 1,
    serviceTypes: "all",
    slots: [
      { id: "tue-1", timeRange: "08:00 AM - 10:00 AM", isActive: true, tag: "Early Morning" },
      { id: "tue-2", timeRange: "10:00 AM - 12:00 PM", isActive: true, tag: "Peak Hours" },
      { id: "tue-3", timeRange: "12:00 PM - 02:00 PM", isActive: true, tag: "Afternoon" },
      { id: "tue-4", timeRange: "02:00 PM - 04:00 PM", isActive: true, tag: "Afternoon" },
      { id: "tue-5", timeRange: "04:00 PM - 06:00 PM", isActive: true, tag: "Evening" },
      { id: "tue-6", timeRange: "06:00 PM - 08:30 PM", isActive: true, tag: "Night Glow" },
    ],
  },
  {
    day: "Wednesday",
    isOpen: true,
    startTime: "08:00 AM",
    endTime: "08:30 PM",
    maxBookingsPerSlot: 1,
    serviceTypes: "all",
    slots: [
      { id: "wed-1", timeRange: "08:00 AM - 10:00 AM", isActive: true, tag: "Early Morning" },
      { id: "wed-2", timeRange: "10:00 AM - 12:00 PM", isActive: true, tag: "Peak Hours" },
      { id: "wed-3", timeRange: "12:00 PM - 02:00 PM", isActive: true, tag: "Afternoon" },
      { id: "wed-4", timeRange: "02:00 PM - 04:00 PM", isActive: true, tag: "Afternoon" },
      { id: "wed-5", timeRange: "04:00 PM - 06:00 PM", isActive: true, tag: "Evening" },
      { id: "wed-6", timeRange: "06:00 PM - 08:30 PM", isActive: true, tag: "Night Glow" },
    ],
  },
  {
    day: "Thursday",
    isOpen: true,
    startTime: "08:00 AM",
    endTime: "08:30 PM",
    maxBookingsPerSlot: 1,
    serviceTypes: "all",
    slots: [
      { id: "thu-1", timeRange: "08:00 AM - 10:00 AM", isActive: true, tag: "Early Morning" },
      { id: "thu-2", timeRange: "10:00 AM - 12:00 PM", isActive: true, tag: "Peak Hours" },
      { id: "thu-3", timeRange: "12:00 PM - 02:00 PM", isActive: true, tag: "Afternoon" },
      { id: "thu-4", timeRange: "02:00 PM - 04:00 PM", isActive: true, tag: "Afternoon" },
      { id: "thu-5", timeRange: "04:00 PM - 06:00 PM", isActive: true, tag: "Evening" },
      { id: "thu-6", timeRange: "06:00 PM - 08:30 PM", isActive: true, tag: "Night Glow" },
    ],
  },
  {
    day: "Friday",
    isOpen: true,
    startTime: "08:00 AM",
    endTime: "08:30 PM",
    maxBookingsPerSlot: 1,
    serviceTypes: "all",
    slots: [
      { id: "fri-1", timeRange: "08:00 AM - 10:00 AM", isActive: true, tag: "Early Morning" },
      { id: "fri-2", timeRange: "10:00 AM - 12:00 PM", isActive: true, tag: "Peak Hours" },
      { id: "fri-3", timeRange: "12:00 PM - 02:00 PM", isActive: true, tag: "Afternoon" },
      { id: "fri-4", timeRange: "02:00 PM - 04:00 PM", isActive: true, tag: "Afternoon" },
      { id: "fri-5", timeRange: "04:00 PM - 06:00 PM", isActive: true, tag: "Evening" },
      { id: "fri-6", timeRange: "06:00 PM - 08:30 PM", isActive: true, tag: "Night Glow" },
    ],
  },
  {
    day: "Saturday",
    isOpen: true,
    startTime: "07:30 AM",
    endTime: "09:00 PM",
    maxBookingsPerSlot: 1,
    serviceTypes: "all",
    slots: [
      { id: "sat-1", timeRange: "07:30 AM - 09:30 AM", isActive: true, tag: "Muhurtham Special" },
      { id: "sat-2", timeRange: "09:30 AM - 12:00 PM", isActive: true, tag: "Peak Bridal" },
      { id: "sat-3", timeRange: "12:00 PM - 02:30 PM", isActive: true, tag: "Afternoon" },
      { id: "sat-4", timeRange: "02:30 PM - 05:00 PM", isActive: true, tag: "Evening Prep" },
      { id: "sat-5", timeRange: "05:00 PM - 07:00 PM", isActive: true, tag: "Reception Trio" },
      { id: "sat-6", timeRange: "07:00 PM - 09:00 PM", isActive: true, tag: "Night Glow" },
    ],
  },
  {
    day: "Sunday",
    isOpen: true,
    startTime: "07:30 AM",
    endTime: "09:00 PM",
    maxBookingsPerSlot: 1,
    serviceTypes: "all",
    slots: [
      { id: "sun-1", timeRange: "07:30 AM - 09:30 AM", isActive: true, tag: "Muhurtham Special" },
      { id: "sun-2", timeRange: "09:30 AM - 12:00 PM", isActive: true, tag: "Peak Bridal" },
      { id: "sun-3", timeRange: "12:00 PM - 02:30 PM", isActive: true, tag: "Afternoon" },
      { id: "sun-4", timeRange: "02:30 PM - 05:00 PM", isActive: true, tag: "Evening Prep" },
      { id: "sun-5", timeRange: "05:00 PM - 07:00 PM", isActive: true, tag: "Reception Trio" },
      { id: "sun-6", timeRange: "07:00 PM - 09:00 PM", isActive: true, tag: "Night Glow" },
    ],
  },
];

export interface ISlotRepository {
  getSettings(): Promise<SlotAvailability>;
  updateSettings(updates: Partial<SlotAvailability>): Promise<SlotAvailability>;
}

export class MongoSlotRepository implements ISlotRepository {
  private fallbackMemory: SlotAvailability = {
    ...INITIAL_SLOT_SETTINGS,
    weeklySchedule: DEFAULT_WEEKLY_SCHEDULE,
  };
  private isSeeded = false;

  private async ensureSeeded(): Promise<void> {
    if (!this.isSeeded && isDatabaseConnected()) {
      try {
        const count = await SlotModel.countDocuments();
        if (count === 0) {
          await SlotModel.create({
            ...INITIAL_SLOT_SETTINGS,
            weeklySchedule: DEFAULT_WEEKLY_SCHEDULE,
          });
          logger.info("🌱 Seeded initial slot settings with weekly schedule into MongoDB.");
        } else {
          // If existing without weeklySchedule, set default
          const existing = await SlotModel.findOne();
          if (existing && (!existing.weeklySchedule || existing.weeklySchedule.length === 0)) {
            existing.weeklySchedule = DEFAULT_WEEKLY_SCHEDULE;
            await existing.save();
          }
        }
        this.isSeeded = true;
      } catch (err) {
        logger.warn("Could not check/seed slot settings in MongoDB:", err);
      }
    }
  }

  public async getSettings(): Promise<SlotAvailability> {
    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      const doc = await SlotModel.findOne().lean();
      if (doc) {
        return {
          morning: doc.morning,
          afternoon: doc.afternoon,
          evening: doc.evening,
          emergencyHomeVisits: doc.emergencyHomeVisits,
          maxBookingsPerDay: doc.maxBookingsPerDay,
          doorstepRadiusKm: doc.doorstepRadiusKm,
          blockedDates: doc.blockedDates || [],
          weeklySchedule: doc.weeklySchedule && doc.weeklySchedule.length ? doc.weeklySchedule : DEFAULT_WEEKLY_SCHEDULE,
        };
      }
    }

    return { ...this.fallbackMemory };
  }

  public async updateSettings(updates: Partial<SlotAvailability>): Promise<SlotAvailability> {
    if (isDatabaseConnected()) {
      await this.ensureSeeded();
      const doc = await SlotModel.findOneAndUpdate(
        {},
        { $set: updates },
        { new: true, upsert: true }
      ).lean();

      return {
        morning: doc.morning,
        afternoon: doc.afternoon,
        evening: doc.evening,
        emergencyHomeVisits: doc.emergencyHomeVisits,
        maxBookingsPerDay: doc.maxBookingsPerDay,
        doorstepRadiusKm: doc.doorstepRadiusKm,
        blockedDates: doc.blockedDates || [],
        weeklySchedule: doc.weeklySchedule && doc.weeklySchedule.length ? doc.weeklySchedule : DEFAULT_WEEKLY_SCHEDULE,
      };
    }

    this.fallbackMemory = {
      ...this.fallbackMemory,
      ...updates,
    };
    return { ...this.fallbackMemory };
  }
}

export const slotRepository = new MongoSlotRepository();
