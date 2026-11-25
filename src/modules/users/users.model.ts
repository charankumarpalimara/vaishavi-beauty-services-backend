import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcryptjs";
import { UserEntity } from "./users.entity.js";

export interface UserDocument extends Omit<UserEntity, "id">, Document {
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

export const UserModel = mongoose.model<UserDocument>("User", UserSchema);
