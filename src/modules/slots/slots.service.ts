import { ISlotRepository, slotRepository } from "./slots.repository.js";
import {
  SlotAvailability,
  DayOfWeek,
  DateAvailabilityResponse,
  SlotAvailabilityItem,
} from "./slots.entity.js";
import { UpdateSlotSettingsDto } from "./slots.dto.js";
import { IBookingRepository, bookingRepository } from "../bookings/bookings.repository.js";

const WEEKDAY_NAMES: DayOfWeek[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export class SlotsService {
  constructor(
    private readonly repository: ISlotRepository = slotRepository,
    private readonly bookingsRepo: IBookingRepository = bookingRepository
  ) {}

  public async getSettings(): Promise<SlotAvailability> {
    return this.repository.getSettings();
  }

  public async updateSettings(updates: UpdateSlotSettingsDto): Promise<SlotAvailability> {
    return this.repository.updateSettings(updates);
  }

  // Toggle blocked date
  public async toggleBlockDate(date: string, reason?: string): Promise<{ blockedDates: string[]; isBlocked: boolean }> {
    const settings = await this.repository.getSettings();
    const cleanDate = date.trim();
    const existingIndex = settings.blockedDates.findIndex((item) => item.includes(cleanDate));

    let updatedDates: string[];
    let isBlocked: boolean;

    if (existingIndex >= 0) {
      updatedDates = settings.blockedDates.filter((_, idx) => idx !== existingIndex);
      isBlocked = false;
    } else {
      const entry = reason ? `${cleanDate} (${reason})` : `${cleanDate} (Fully Booked)`;
      updatedDates = [...settings.blockedDates, entry];
      isBlocked = true;
    }

    await this.repository.updateSettings({ blockedDates: updatedDates });
    return { blockedDates: updatedDates, isBlocked };
  }

  // 🌟 Core user feature: Calculate and return free slots for any requested date
  public async getAvailabilityForDate(dateStr: string): Promise<DateAvailabilityResponse> {
    const targetDate = new Date(dateStr);
    if (isNaN(targetDate.getTime())) {
      throw new Error(`Invalid date format '${dateStr}', expected YYYY-MM-DD`);
    }

    const isoDate = targetDate.toISOString().split("T")[0];
    const dayOfWeek = WEEKDAY_NAMES[targetDate.getDay()];

    const settings = await this.repository.getSettings();

    // 1. Check if date is explicitly blocked
    const blockEntry = settings.blockedDates.find((item) => item.includes(isoDate));
    const isBlocked = Boolean(blockEntry);
    let blockReason: string | undefined;
    if (isBlocked && blockEntry) {
      const match = blockEntry.match(/\((.*?)\)/);
      blockReason = match ? match[1] : "Fully Booked by Vaishnavi";
    }

    // 2. Lookup DayScheduleConfig from weeklySchedule
    const dayConfig = settings.weeklySchedule?.find((d) => d.day === dayOfWeek);
    const isStoreOpen = !isBlocked && (dayConfig ? dayConfig.isOpen : true);

    // 3. Fetch existing confirmed/pending bookings for this date to determine slot usage
    const allBookings = await this.bookingsRepo.findAll();
    const dateBookings = allBookings.filter((b) => {
      if (!b.date) return false;
      if (b.status === "Cancelled") return false;

      const bDate = b.date.toLowerCase();
      if (b.date === isoDate || b.date.includes(isoDate)) return true;

      // Relative date support
      const now = new Date();
      const todayIso = now.toISOString().split("T")[0];
      const tomorrow = new Date(now);
      tomorrow.setDate(now.getDate() + 1);
      const tomorrowIso = tomorrow.toISOString().split("T")[0];

      if (isoDate === todayIso && bDate.includes("today")) return true;
      if (isoDate === tomorrowIso && bDate.includes("tomorrow")) return true;

      return false;
    });

    const isDayMaxedOut = dateBookings.length >= (settings.maxBookingsPerDay || 6);

    // 4. Default slots template if not configured
    const configuredSlots = dayConfig && dayConfig.slots && dayConfig.slots.length > 0
      ? dayConfig.slots
      : [
          { id: "slot-1", timeRange: "08:00 AM - 10:00 AM", isActive: true },
          { id: "slot-2", timeRange: "10:00 AM - 12:00 PM", isActive: true },
          { id: "slot-3", timeRange: "12:00 PM - 02:00 PM", isActive: true },
          { id: "slot-4", timeRange: "02:00 PM - 04:00 PM", isActive: true },
          { id: "slot-5", timeRange: "04:00 PM - 06:00 PM", isActive: true },
          { id: "slot-6", timeRange: "06:00 PM - 08:30 PM", isActive: true },
        ];

    const maxCapacity = dayConfig?.maxBookingsPerSlot || 1;

    // Helper to determine time period
    const getPeriod = (timeStr: string): "Morning" | "Afternoon" | "Evening" => {
      const lower = timeStr.toLowerCase();
      if (lower.includes("08:") || lower.includes("09:") || lower.includes("10:") || lower.includes("11:")) {
        return "Morning";
      }
      if (lower.includes("12:") || lower.includes("01:") || lower.includes("02:") || lower.includes("03:")) {
        return "Afternoon";
      }
      return "Evening";
    };

    // 5. Build slot availability list
    const slots: SlotAvailabilityItem[] = configuredSlots.map((slot) => {
      const period = getPeriod(slot.timeRange);

      // Period master toggle check
      let periodEnabled = true;
      if (period === "Morning" && !settings.morning) periodEnabled = false;
      if (period === "Afternoon" && !settings.afternoon) periodEnabled = false;
      if (period === "Evening" && !settings.evening) periodEnabled = false;

      // Count bookings matching this slot
      const bookedCount = dateBookings.filter((b) => {
        if (!b.timeSlot) return false;
        return b.timeSlot.trim().toLowerCase() === slot.timeRange.trim().toLowerCase();
      }).length;

      let isAvailable = true;
      let reason: string | undefined;

      if (isBlocked) {
        isAvailable = false;
        reason = blockReason || "Date blocked";
      } else if (!isStoreOpen) {
        isAvailable = false;
        reason = `${dayOfWeek} is studio weekly day-off`;
      } else if (!slot.isActive) {
        isAvailable = false;
        reason = "Slot disabled in schedule";
      } else if (!periodEnabled) {
        isAvailable = false;
        reason = `${period} hours temporarily paused`;
      } else if (isDayMaxedOut) {
        isAvailable = false;
        reason = "Daily maximum appointment capacity reached";
      } else if (bookedCount >= maxCapacity) {
        isAvailable = false;
        reason = "Slot already booked";
      }

      return {
        id: slot.id,
        timeRange: slot.timeRange,
        period,
        isAvailable,
        bookedCount,
        maxCapacity,
        reason,
      };
    });

    const totalSlots = slots.length;
    const availableSlotsCount = slots.filter((s) => s.isAvailable).length;
    const bookedSlotsCount = slots.filter((s) => !s.isAvailable).length;

    return {
      date: isoDate,
      dayOfWeek,
      isBlocked,
      blockReason,
      isStoreOpen,
      totalSlots,
      availableSlotsCount,
      bookedSlotsCount,
      doorstepRadiusKm: settings.doorstepRadiusKm,
      emergencyHomeVisits: settings.emergencyHomeVisits,
      slots,
    };
  }
}

export const slotsService = new SlotsService();
