import mongoose, { Schema, Document } from "mongoose";
import { BookingRecord, BookingStatus, ServiceLocationType } from "./bookings.entity.js";

export interface BookingDocument extends Omit<BookingRecord, "id">, Document {
  id: string;
}

const BookingItemSchema = new Schema(
  {
    title: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, default: 1 },
  },
  { _id: false }
);

const BookingSchema = new Schema<BookingDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    clientName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    altPhone: { type: String },
    serviceType: { type: String, enum: ["home", "studio"], default: "home" },
    address: { type: String, default: "Bahadurpally" },
    date: { type: String, default: "Today" },
    timeSlot: { type: String, default: "10:00 AM - 12:00 PM" },
    services: { type: [BookingItemSchema], required: true },
    totalAmount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
      index: true,
    },
    notes: { type: String },
    createdAt: { type: String, default: "Just now" },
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

export const BookingModel = mongoose.model<BookingDocument>("Booking", BookingSchema);
