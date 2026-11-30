import mongoose, { Schema, Document } from "mongoose";
import { IDaySlotItem } from "./Slot.model.js";

export interface IDateSlot {
  date: string; // YYYY-MM-DD
  dayOfWeek: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
  isOpen: boolean;
  isBlocked: boolean;
  blockReason?: string;
  startTime: string;
  endTime: string;
  maxBookingsPerSlot: number;
  serviceTypes: "all" | "home" | "studio";
  slots: IDaySlotItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface DateSlotDocument extends IDateSlot, Document {}

const DateSlotItemSchema = new Schema<IDaySlotItem>(
  {
    id: { type: String, required: true },
    timeRange: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    tag: { type: String },
  },
  { _id: false }
);

const DateSlotSchema = new Schema<DateSlotDocument>(
  {
    date: { type: String, required: true, unique: true, index: true },
    dayOfWeek: {
      type: String,
      required: true,
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    },
    isOpen: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },
    blockReason: { type: String },
    startTime: { type: String, default: "08:00 AM" },
    endTime: { type: String, default: "08:30 PM" },
    maxBookingsPerSlot: { type: Number, default: 1 },
    serviceTypes: { type: String, enum: ["all", "home", "studio"], default: "all" },
    slots: { type: [DateSlotItemSchema], default: [] },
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

export const DateSlotModel =
  mongoose.models.DateSlot || mongoose.model<DateSlotDocument>("DateSlot", DateSlotSchema);
export default DateSlotModel;
