import {
  SlotModel,
  DateSlotModel,
  BookingModel,
  ISlotSettings,
  IDateSlot,
  IDayScheduleConfig,
} from "../models/index.js";
import { ensureDatabaseConnected } from "../config/database.js";
import { BadRequestError } from "../errors/badRequestError.js";
import { NotFoundError } from "../errors/notFoundError.js";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export interface SlotAvailabilityItem {
  id: string;
  timeRange: string;
  period: "Morning" | "Afternoon" | "Evening";
  tag?: string;
  isAvailable: boolean;
  bookedCount: number;
  maxCapacity: number;
  reason?: string;
}

export interface DateAvailabilityItem {
  date: string;
  dayOfWeek: string;
  isAvailable: boolean;
  isBlocked: boolean;
  blockReason?: string;
  isStoreOpen: boolean;
  startTime: string;
  endTime: string;
  serviceTypes: "all" | "home" | "studio";
  totalSlots: number;
  availableSlotsCount: number;
  bookedSlotsCount: number;
  doorstepRadiusKm: number;
  emergencyHomeVisits: boolean;
  slots: SlotAvailabilityItem[];
}

export interface UpdateSlotsPayload extends Partial<ISlotSettings> {
  fromDate?: string;
  toDate?: string;
}

const inferPeriod = (timeRange: string, tag?: string): "Morning" | "Afternoon" | "Evening" => {
  const startPart = timeRange.split("-")[0]?.trim() || "";
  const match = startPart.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (match) {
    let hour = parseInt(match[1], 10);
    const meridiem = match[3].toUpperCase();
    if (meridiem === "PM" && hour !== 12) hour += 12;
    if (meridiem === "AM" && hour === 12) hour = 0;

    if (hour < 12) return "Morning";
    if (hour < 16) return "Afternoon";
    return "Evening";
  }

  const text = `${tag || ""} ${timeRange}`.toLowerCase();
  if (text.includes("morning")) return "Morning";
  if (text.includes("evening") || text.includes("night") || text.includes("reception")) {
    return "Evening";
  }
  if (text.includes("afternoon")) return "Afternoon";
  if (timeRange.toUpperCase().includes("AM")) return "Morning";
  return "Afternoon";
};

const formatIsoDate = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export class SlotService {
  // 1. Get global slot settings
  async getSlots() {
    ensureDatabaseConnected();
    const slots = await SlotModel.findOne().lean();
    if (!slots) {
      throw new NotFoundError("Slot settings not configured in database");
    }
    return slots;
  }

  // 2. Update slot settings AND store per-date documents when fromDate & toDate are provided
  async updateSlots(payload: UpdateSlotsPayload) {
    ensureDatabaseConnected();
    const { fromDate, toDate, ...settingsUpdates } = payload;

    const updatedSettings = await SlotModel.findOneAndUpdate({}, settingsUpdates, {
      new: true,
      upsert: true,
    }).lean();

    let generatedCount = 0;

    if (fromDate && toDate) {
      const start = new Date(`${fromDate}T00:00:00`);
      const end = new Date(`${toDate}T00:00:00`);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        throw new BadRequestError("Invalid fromDate or toDate format. Expected YYYY-MM-DD.");
      }
      if (start > end) {
        throw new BadRequestError("fromDate cannot be after toDate.");
      }

      const diffDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      if (diffDays > 366) {
        throw new BadRequestError("Date range cannot exceed 366 days at once.");
      }

      const scheduleSource: IDayScheduleConfig[] =
        (settingsUpdates.weeklySchedule && settingsUpdates.weeklySchedule.length > 0
          ? settingsUpdates.weeklySchedule
          : updatedSettings?.weeklySchedule) || [];

      const blockedEntries = updatedSettings?.blockedDates || [];
      const bulkOps = [];

      for (let i = 0; i < diffDays; i++) {
        const current = new Date(start);
        current.setDate(start.getDate() + i);
        const dateStr = formatIsoDate(current);
        const dayOfWeek = DAY_NAMES[current.getDay()];

        const dayConfig = scheduleSource.find(
          (d) => d.day.toLowerCase() === dayOfWeek.toLowerCase()
        );

        const matchedBlock = blockedEntries.find((entry: string) => entry.startsWith(dateStr));
        const isBlocked = Boolean(matchedBlock);
        const blockReason =
          matchedBlock && matchedBlock.length > dateStr.length
            ? matchedBlock.slice(dateStr.length).replace(/^[\s(]+|[)]+$/g, "")
            : undefined;

        const docData: Partial<IDateSlot> = {
          date: dateStr,
          dayOfWeek,
          isOpen: dayConfig ? dayConfig.isOpen : true,
          isBlocked,
          ...(blockReason ? { blockReason } : {}),
          startTime: dayConfig?.startTime ?? "08:00 AM",
          endTime: dayConfig?.endTime ?? "08:30 PM",
          maxBookingsPerSlot: dayConfig?.maxBookingsPerSlot ?? 1,
          serviceTypes: dayConfig?.serviceTypes ?? "all",
          slots: dayConfig?.slots ?? [],
        };

        bulkOps.push({
          updateOne: {
            filter: { date: dateStr },
            update: { $set: docData },
            upsert: true,
          },
        });
      }

      if (bulkOps.length > 0) {
        await DateSlotModel.bulkWrite(bulkOps);
        generatedCount = bulkOps.length;
      }
    }

    return {
      ...updatedSettings,
      generatedDateDocuments: generatedCount,
    };
  }

  // 3. Block or unblock date (updates both global blockedDates and the per-date DateSlot document)
  async blockDate(date: string, isBlocked: boolean, reason?: string) {
    ensureDatabaseConnected();
    if (!date) {
      throw new BadRequestError("Date is required");
    }

    const settings = await SlotModel.findOne();
    if (!settings) {
      throw new NotFoundError("Slot settings not configured in database");
    }

    let blocked = settings.blockedDates || [];
    if (isBlocked) {
      const exists = blocked.some((d: string) => d.startsWith(date));
      if (!exists) {
        blocked.push(reason ? `${date} (${reason})` : date);
      }
    } else {
      blocked = blocked.filter((d: string) => !d.startsWith(date));
    }
    settings.blockedDates = blocked;
    await settings.save();

    // Also update individual DateSlot document if it exists
    await DateSlotModel.findOneAndUpdate(
      { date },
      {
        $set: {
          isBlocked,
          blockReason: isBlocked ? reason || "Blocked by admin" : undefined,
        },
      }
    );

    return { blockedDates: blocked, isBlocked };
  }

  private buildDateAvailability(
    dateStr: string,
    settings: ISlotSettings | null,
    dateDoc: IDateSlot | null,
    bookingsForDate: Array<{ timeSlot?: string }>
  ): DateAvailabilityItem {
    const parsed = new Date(`${dateStr}T00:00:00`);
    const dayOfWeek = isNaN(parsed.getTime())
      ? "Monday"
      : DAY_NAMES[parsed.getDay()];

    // If no DateSlot document exists in DB for this date, no slots have been released
    if (!dateDoc) {
      return {
        date: dateStr,
        dayOfWeek,
        isAvailable: false,
        isBlocked: false,
        isStoreOpen: false,
        startTime: "",
        endTime: "",
        serviceTypes: "all",
        totalSlots: 0,
        availableSlotsCount: 0,
        bookedSlotsCount: bookingsForDate.length,
        doorstepRadiusKm: settings?.doorstepRadiusKm ?? 15,
        emergencyHomeVisits: settings?.emergencyHomeVisits ?? true,
        slots: [],
      };
    }

    const blockedEntries = settings?.blockedDates || [];
    const matchedBlock = blockedEntries.find((entry) => entry.startsWith(dateStr));
    const isBlocked = dateDoc.isBlocked || Boolean(matchedBlock);

    let blockReason: string | undefined = dateDoc.blockReason;
    if (!blockReason && matchedBlock && matchedBlock.length > dateStr.length) {
      blockReason = matchedBlock.slice(dateStr.length).replace(/^[\s(]+|[)]+$/g, "");
    }

    const isStoreOpen = dateDoc.isOpen;
    const maxCapacity = dateDoc.maxBookingsPerSlot ?? 1;
    const sourceSlots = (dateDoc.slots || []).filter((s) => s.isActive);

    const slotCounts: Record<string, number> = {};
    for (const b of bookingsForDate) {
      if (b.timeSlot) {
        slotCounts[b.timeSlot] = (slotCounts[b.timeSlot] || 0) + 1;
      }
    }

    const slots: SlotAvailabilityItem[] = sourceSlots.map((s) => {
      const bookedCount = slotCounts[s.timeRange] || 0;
      const slotOpen = !isBlocked && isStoreOpen && bookedCount < maxCapacity;
      return {
        id: s.id,
        timeRange: s.timeRange,
        period: inferPeriod(s.timeRange, s.tag),
        ...(s.tag ? { tag: s.tag } : {}),
        isAvailable: slotOpen,
        bookedCount,
        maxCapacity,
        ...(isBlocked
          ? { reason: blockReason || "Date is blocked" }
          : !isStoreOpen
          ? { reason: "Closed on this day" }
          : bookedCount >= maxCapacity
          ? { reason: "Slot full" }
          : {}),
      };
    });

    const availableSlotsCount = slots.filter((s) => s.isAvailable).length;
    const bookedSlotsCount = bookingsForDate.length;
    const maxPerDay = settings?.maxBookingsPerDay ?? 6;
    const isAvailable =
      !isBlocked && isStoreOpen && availableSlotsCount > 0 && bookedSlotsCount < maxPerDay;

    return {
      date: dateStr,
      dayOfWeek,
      isAvailable,
      isBlocked,
      ...(blockReason ? { blockReason } : {}),
      isStoreOpen,
      startTime: dateDoc.startTime,
      endTime: dateDoc.endTime,
      serviceTypes: dateDoc.serviceTypes,
      totalSlots: slots.length,
      availableSlotsCount,
      bookedSlotsCount,
      doorstepRadiusKm: settings?.doorstepRadiusKm ?? 15,
      emergencyHomeVisits: settings?.emergencyHomeVisits ?? true,
      slots,
    };
  }

  // 4a. Check availability for a single specific date
  async getAvailability(dateStr: string): Promise<DateAvailabilityItem> {
    ensureDatabaseConnected();
    const [settings, dateDoc, bookings] = await Promise.all([
      SlotModel.findOne().lean(),
      DateSlotModel.findOne({ date: dateStr }).lean(),
      BookingModel.find({
        date: dateStr,
        status: { $ne: "Cancelled" },
      })
        .select("timeSlot")
        .lean(),
    ]);

    return this.buildDateAvailability(dateStr, settings, dateDoc, bookings);
  }

  // 4b. Release date-wise availability list (default 30 days)
  async getAvailabilityList(
    startDateStr?: string,
    daysCount: number = 30
  ): Promise<DateAvailabilityItem[]> {
    ensureDatabaseConnected();
    const safeDays = Math.min(Math.max(Number(daysCount) || 30, 1), 90);
    const start = startDateStr ? new Date(`${startDateStr}T00:00:00`) : new Date();
    const baseDate = isNaN(start.getTime()) ? new Date() : start;

    const dateStrings: string[] = [];
    for (let i = 0; i < safeDays; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      dateStrings.push(formatIsoDate(d));
    }

    const [settings, dateDocs, bookings] = await Promise.all([
      SlotModel.findOne().lean(),
      DateSlotModel.find({ date: { $in: dateStrings } }).sort({ date: 1 }).lean(),
      BookingModel.find({
        date: { $in: dateStrings },
        status: { $ne: "Cancelled" },
      })
        .select("date timeSlot")
        .lean(),
    ]);

    const bookingsByDate: Record<string, Array<{ timeSlot?: string }>> = {};
    for (const b of bookings) {
      const dKey = b.date;
      if (!bookingsByDate[dKey]) bookingsByDate[dKey] = [];
      bookingsByDate[dKey].push(b);
    }

    // Strictly return only the DateSlot documents that actually exist in MongoDB
    return dateDocs.map((doc) =>
      this.buildDateAvailability(
        doc.date,
        settings,
        doc,
        bookingsByDate[doc.date] || []
      )
    );
  }

  // 4c. Release date-wise availability for a specific month & year (1-12, YYYY)
  async getAvailabilityByMonth(
    month: number,
    year: number
  ): Promise<DateAvailabilityItem[]> {
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new BadRequestError("Month must be a number between 1 and 12.");
    }
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      throw new BadRequestError("Please provide a valid 4-digit year.");
    }

    const daysInMonth = new Date(year, month, 0).getDate();
    const startDateStr = `${year}-${String(month).padStart(2, "0")}-01`;
    return this.getAvailabilityList(startDateStr, daysInMonth);
  }
}

export const slotService = new SlotService();
