import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcryptjs";
import { AdminEntity } from "./admin.entity.js";

export interface AdminDocument extends Omit<AdminEntity, "id">, Document {
  id: string;
  comparePassword(candidate: string): Promise<boolean>;
}

const AdminSchema = new Schema<AdminDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    email: { type: String, trim: true, lowercase: true },
    role: { type: String, default: "admin", immutable: true },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret._id;
        delete ret.__v;
        delete ret.password; // Never expose password hash in JSON
        return ret;
      },
    },
  }
);

// Method to verify password against bcrypt hash or plaintext comparison
AdminSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  if (this.password.startsWith("$2a$") || this.password.startsWith("$2b$")) {
    return bcrypt.compare(candidate, this.password);
  }
  return this.password === candidate;
};

export const AdminModel = mongoose.model<AdminDocument>("Admin", AdminSchema);
