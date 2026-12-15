import mongoose, { Schema, Document } from "mongoose";

export interface ISectionItem {
  title: string;
  subtitle?: string;
  value?: string;
  imageUrl?: string;
}

export interface ISection {
  id: string;
  key: string;
  title: string;
  subtitle?: string;
  badge?: string;
  description?: string;
  sectionType: "promo" | "announcement" | "gallery" | "testimonial" | "faq" | "custom";
  platform: "web" | "mobile" | "both";
  imageUrl?: string;
  ctaText?: string;
  ctaLink?: string;
  serviceIds: string[];
  items: ISectionItem[];
  priority: number;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SectionDocument extends Omit<ISection, "id">, Document {
  id: string;
}

const SectionItemSchema = new Schema<ISectionItem>(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "" },
    value: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
  },
  { _id: false }
);

const SectionSchema = new Schema<SectionDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    key: { type: String, required: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "" },
    badge: { type: String, default: "" },
    description: { type: String, default: "" },
    sectionType: {
      type: String,
      enum: ["promo", "announcement", "gallery", "testimonial", "faq", "custom"],
      default: "custom",
      index: true,
    },
    platform: {
      type: String,
      enum: ["web", "mobile", "both"],
      default: "web",
      index: true,
    },
    imageUrl: { type: String, default: "" },
    ctaText: { type: String, default: "" },
    ctaLink: { type: String, default: "" },
    serviceIds: { type: [String], default: [] },
    items: { type: [SectionItemSchema], default: [] },
    priority: { type: Number, default: 1, index: true },
    displayOrder: { type: Number, default: 0 },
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

export const SectionModel =
  mongoose.models.Section || mongoose.model<SectionDocument>("Section", SectionSchema);
export default SectionModel;
