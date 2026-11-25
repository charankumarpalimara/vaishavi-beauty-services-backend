import { SlotAvailability, DayScheduleConfig } from "./slots.entity.js";
import { FieldValidationError } from "../../errors/validationError.js";

export type UpdateSlotSettingsDto = Partial<SlotAvailability>;

export interface ToggleDateBlockDto {
  date: string; // YYYY-MM-DD
  reason?: string;
}

export const validateUpdateSlotSettings = (data: unknown): { errors?: FieldValidationError[]; value?: UpdateSlotSettingsDto } => {
  const errors: FieldValidationError[] = [];
  const body = (data || {}) as Record<string, unknown>;
  const value: UpdateSlotSettingsDto = {};

  if (body.morning !== undefined) {
    if (typeof body.morning !== "boolean") {
      errors.push({ field: "morning", message: "morning must be a boolean" });
    } else {
      value.morning = body.morning;
    }
  }

  if (body.afternoon !== undefined) {
    if (typeof body.afternoon !== "boolean") {
      errors.push({ field: "afternoon", message: "afternoon must be a boolean" });
    } else {
      value.afternoon = body.afternoon;
    }
  }

  if (body.evening !== undefined) {
    if (typeof body.evening !== "boolean") {
      errors.push({ field: "evening", message: "evening must be a boolean" });
    } else {
      value.evening = body.evening;
    }
  }

  if (body.emergencyHomeVisits !== undefined) {
    if (typeof body.emergencyHomeVisits !== "boolean") {
      errors.push({ field: "emergencyHomeVisits", message: "emergencyHomeVisits must be a boolean" });
    } else {
      value.emergencyHomeVisits = body.emergencyHomeVisits;
    }
  }

  if (body.maxBookingsPerDay !== undefined) {
    const num = Number(body.maxBookingsPerDay);
    if (isNaN(num) || num < 1) {
      errors.push({ field: "maxBookingsPerDay", message: "maxBookingsPerDay must be a positive number" });
    } else {
      value.maxBookingsPerDay = num;
    }
  }

  if (body.doorstepRadiusKm !== undefined) {
    const num = Number(body.doorstepRadiusKm);
    if (isNaN(num) || num < 1) {
      errors.push({ field: "doorstepRadiusKm", message: "doorstepRadiusKm must be a positive number" });
    } else {
      value.doorstepRadiusKm = num;
    }
  }

  if (body.blockedDates !== undefined) {
    if (!Array.isArray(body.blockedDates)) {
      errors.push({ field: "blockedDates", message: "blockedDates must be an array of strings" });
    } else {
      value.blockedDates = body.blockedDates.map(String);
    }
  }

  if (body.weeklySchedule !== undefined) {
    if (!Array.isArray(body.weeklySchedule)) {
      errors.push({ field: "weeklySchedule", message: "weeklySchedule must be an array" });
    } else {
      value.weeklySchedule = body.weeklySchedule as DayScheduleConfig[];
    }
  }

  if (errors.length > 0) return { errors };
  return { value };
};

export const validateToggleDateBlock = (data: unknown): { errors?: FieldValidationError[]; value?: ToggleDateBlockDto } => {
  const errors: FieldValidationError[] = [];
  const body = (data || {}) as Record<string, unknown>;

  if (!body.date || typeof body.date !== "string") {
    errors.push({ field: "date", message: "Date is required (YYYY-MM-DD)" });
  }

  if (errors.length > 0) return { errors };

  return {
    value: {
      date: (body.date as string).trim(),
      reason: typeof body.reason === "string" ? body.reason.trim() : undefined,
    },
  };
};
