import mongoose, { Schema, Document } from "mongoose";

export interface ITransaction {
  id: string;
  bookingId?: string;
  userId?: string;
  clientName: string;
  phone: string;
  date: string;
  time: string;
  serviceSummary: string;
  amount: number;
  paymentMethod: "UPI (GPay / PhonePe)" | "Cash" | "Bank Transfer";
  paymentType: "Full Payment" | "Advance Token (50%)" | "Balance Settlement";
  status: "Completed" | "Pending" | "Refunded";
  referenceNumber?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionDocument extends Omit<ITransaction, "id">, Document {
  id: string;
}

const TransactionSchema = new Schema<TransactionDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    bookingId: { type: String, index: true },
    userId: { type: String, index: true },
    clientName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    date: { type: String, default: "Today" },
    time: { type: String, default: "" },
    serviceSummary: { type: String, default: "Beauty Service" },
    amount: { type: Number, default: 0 },
    paymentMethod: {
      type: String,
      enum: ["UPI (GPay / PhonePe)", "Cash", "Bank Transfer"],
      default: "Cash",
    },
    paymentType: {
      type: String,
      enum: ["Full Payment", "Advance Token (50%)", "Balance Settlement"],
      default: "Full Payment",
    },
    status: {
      type: String,
      enum: ["Completed", "Pending", "Refunded"],
      default: "Pending",
      index: true,
    },
    referenceNumber: { type: String },
    notes: { type: String },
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

export const TransactionModel =
  mongoose.models.Transaction ||
  mongoose.model<TransactionDocument>("Transaction", TransactionSchema);
export default TransactionModel;
