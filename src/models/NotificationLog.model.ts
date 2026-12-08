import mongoose, { Schema, Document } from "mongoose";

export interface INotificationLog {
  id: string;
  title: string;
  body: string;
  targetType: "all" | "user" | "token";
  targetUserId?: string;
  targetName?: string;
  totalTargeted: number;
  successCount: number;
  failureCount: number;
  status: "sent" | "partial" | "failed" | "skipped";
  errorMessage?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface NotificationLogDocument
  extends Omit<INotificationLog, "id">,
    Document {
  id: string;
}

const NotificationLogSchema = new Schema<NotificationLogDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    targetType: {
      type: String,
      enum: ["all", "user", "token"],
      default: "all",
    },
    targetUserId: { type: String },
    targetName: { type: String },
    totalTargeted: { type: Number, default: 0 },
    successCount: { type: Number, default: 0 },
    failureCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["sent", "partial", "failed", "skipped"],
      default: "sent",
    },
    errorMessage: { type: String },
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

export const NotificationLogModel =
  mongoose.models.NotificationLog ||
  mongoose.model<NotificationLogDocument>(
    "NotificationLog",
    NotificationLogSchema
  );
export default NotificationLogModel;
