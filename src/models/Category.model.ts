import mongoose, { Schema, Document } from "mongoose";

export interface ICategory {
  id: string;
  name: string;
  badge?: string;
  description: string;
  iconKey: string;
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryDocument extends Omit<ICategory, "id">, Document {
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

export const CategoryModel =
  mongoose.models.Category || mongoose.model<CategoryDocument>("Category", CategorySchema);
export default CategoryModel;
