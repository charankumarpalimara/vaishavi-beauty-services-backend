import mongoose, { Schema, Document } from "mongoose";
import { ServiceItem } from "./services.entity.js";

export interface ServiceDocument extends Omit<ServiceItem, "id">, Document {
  id: string;
}

const ServiceSchema = new Schema<ServiceDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    categoryId: { type: String, required: true, index: true },
    categoryName: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number },
    durationMinutes: { type: Number, default: 30 },
    rating: { type: Number, default: 5.0 },
    reviewsCount: { type: Number, default: 1 },
    description: { type: String, default: "" },
    inclusions: { type: [String], default: [] },
    image: { type: String, default: "" },
    isPopular: { type: Boolean, default: false },
    tag: { type: String },
    isActive: { type: Boolean, default: true, index: true },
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

export const ServiceModel = mongoose.model<ServiceDocument>("Service", ServiceSchema);
