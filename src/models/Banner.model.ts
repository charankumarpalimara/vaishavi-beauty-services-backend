import mongoose, { Schema, Document } from "mongoose";

export interface IBanner {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  discountText?: string;
  imageUrl: string;
  linkUrl?: string;
  buttonText?: string;
  platform: "web" | "mobile";
  screen: "web_hero" | "mobile_home" | "mobile_auth";
  placement?: string;
  displayOrder: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BannerDocument extends Omit<IBanner, "id">, Document {
  id: string;
}

const BannerSchema = new Schema<BannerDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "" },
    badge: { type: String },
    discountText: { type: String },
    imageUrl: { type: String, required: true },
    linkUrl: { type: String, default: "/#services" },
    buttonText: { type: String, default: "Book Now" },
    platform: {
      type: String,
      enum: ["web", "mobile"],
      default: "web",
      index: true,
    },
    screen: {
      type: String,
      enum: ["web_hero", "mobile_home", "mobile_auth"],
      default: "web_hero",
      index: true,
    },
    placement: { type: String },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    startDate: { type: String },
    endDate: { type: String },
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

export const BannerModel =
  mongoose.models.Banner || mongoose.model<BannerDocument>("Banner", BannerSchema);
export default BannerModel;
