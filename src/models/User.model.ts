import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser {
  id: string;
  name: string;
  phone: string;
  email?: string;
  password?: string;
  address?: string;
  notes?: string;
  photoUrl?: string;
  fcmToken?: string;
  resetPasswordOtp?: string;
  resetPasswordOtpExpiresAt?: Date;
  role: "user" | "admin";
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserDocument extends Omit<IUser, "id">, Document {
  id: string;
  comparePassword(candidate: string): Promise<boolean>;
}

const UserSchema = new Schema<UserDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true, index: true },
    email: { type: String, trim: true, lowercase: true },
    password: { type: String },
    address: { type: String, default: "" },
    notes: { type: String, default: "" },
    photoUrl: { type: String },
    fcmToken: { type: String },
    resetPasswordOtp: { type: String },
    resetPasswordOtpExpiresAt: { type: Date },
    role: { type: String, default: "user", immutable: true },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        delete ret.resetPasswordOtp;
        delete ret.resetPasswordOtpExpiresAt;
        return ret;
      },
    },
  }
);

UserSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  if (!this.password) return false;
  if (this.password.startsWith("$2a$") || this.password.startsWith("$2b$")) {
    return bcrypt.compare(candidate, this.password);
  }
  return this.password === candidate;
};

export const UserModel =
  mongoose.models.User || mongoose.model<UserDocument>("User", UserSchema);
export default UserModel;
