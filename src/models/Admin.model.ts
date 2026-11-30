import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcryptjs";

export interface IAdmin {
  id: string;
  username: string;
  password?: string;
  name: string;
  phone: string;
  email?: string;
  role: "admin";
  isActive: boolean;
  lastLogin?: string;
}

export interface AdminDocument extends Omit<IAdmin, "id">, Document {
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
        delete ret.password;
        return ret;
      },
    },
  }
);

AdminSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  if (!this.password) return false;
  if (this.password.startsWith("$2a$") || this.password.startsWith("$2b$")) {
    return bcrypt.compare(candidate, this.password);
  }
  return this.password === candidate;
};

export const AdminModel =
  mongoose.models.Admin || mongoose.model<AdminDocument>("Admin", AdminSchema);
export default AdminModel;
