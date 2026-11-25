import mongoose, { Schema, Document } from "mongoose";
import { SlotAvailability, DayScheduleConfig, DaySlotItem } from "./slots.entity.js";

export interface SlotDocument extends SlotAvailability, Document {}

const DaySlotItemSchema = new Schema<DaySlotItem>(
  {
    id: { type: String, required: true },
    timeRange: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    tag: { type: String },
  },
  { _id: false }
);

const DayScheduleConfigSchema = new Schema<DayScheduleConfig>(
  {
    day: {
      type: String,
      required: true,
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    },
    isOpen: { type: Boolean, default: true },
    startTime: { type: String, default: "08:00 AM" },
    endTime: { type: String, default: "08:30 PM" },
    maxBookingsPerSlot: { type: Number, default: 1 },
    serviceTypes: { type: String, enum: ["all", "home", "studio"], default: "all" },
    slots: { type: [DaySlotItemSchema], default: [] },
  },
  { _id: false }
);

const SlotSchema = new Schema<SlotDocument>(
  {
    morning: { type: Boolean, default: true },
    afternoon: { type: Boolean, default: true },
    evening: { type: Boolean, default: true },
    emergencyHomeVisits: { type: Boolean, default: true },
    maxBookingsPerDay: { type: Number, default: 6 },
    doorstepRadiusKm: { type: Number, default: 15 },
    blockedDates: { type: [String], default: [] },
    weeklySchedule: { type: [DayScheduleConfigSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const SlotModel = mongoose.model<SlotDocument>("SlotSetting", SlotSchema);
