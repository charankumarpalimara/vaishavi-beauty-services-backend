export type DayOfWeek =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface DaySlotItem {
  id: string;
  timeRange: string;
  isActive: boolean;
  tag?: string;
}

export interface DayScheduleConfig {
  day: DayOfWeek;
  isOpen: boolean;
  startTime: string;
  endTime: string;
  maxBookingsPerSlot: number;
  serviceTypes: "all" | "home" | "studio";
  slots: DaySlotItem[];
}

export interface SlotAvailability {
  morning: boolean;
  afternoon: boolean;
  evening: boolean;
  emergencyHomeVisits: boolean;
  maxBookingsPerDay: number;
  doorstepRadiusKm: number;
  blockedDates: string[];
  weeklySchedule?: DayScheduleConfig[];
}

export interface SlotAvailabilityItem {
  id: string;
  timeRange: string;
  period: "Morning" | "Afternoon" | "Evening";
  isAvailable: boolean;
  bookedCount: number;
  maxCapacity: number;
  reason?: string;
}

export interface DateAvailabilityResponse {
  date: string; // YYYY-MM-DD
  dayOfWeek: DayOfWeek;
  isBlocked: boolean;
  blockReason?: string;
  isStoreOpen: boolean;
  totalSlots: number;
  availableSlotsCount: number;
  bookedSlotsCount: number;
  doorstepRadiusKm: number;
  emergencyHomeVisits: boolean;
  slots: SlotAvailabilityItem[];
}
