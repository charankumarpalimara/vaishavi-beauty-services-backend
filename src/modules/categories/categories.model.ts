import mongoose, { Schema, Document } from "mongoose";
import { CategoryItem } from "./categories.entity.js";

export interface CategoryDocument extends Omit<CategoryItem, "id">, Document {
  id: string;
}

const CategorySchema = new Schema<CategoryDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    badge: { type: String },
    description: { type: String, default: "" },
    iconKey: { type: String, default: "sparkles" },
    imageUrl: { type: String, required: true },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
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

export const CategoryModel = mongoose.model<CategoryDocument>("Category", CategorySchema);
