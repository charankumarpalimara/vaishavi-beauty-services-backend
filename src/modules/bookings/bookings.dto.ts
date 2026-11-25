import { BookingStatus, ServiceLocationType, BookingServiceItem } from "./bookings.entity.js";
import { FieldValidationError } from "../../errors/validationError.js";

export interface CreateBookingDto {
  clientName: string;
  phone: string;
  altPhone?: string;
  serviceType?: ServiceLocationType;
  address?: string;
  date?: string;
  timeSlot?: string;
  services: BookingServiceItem[];
  totalAmount?: number;
  notes?: string;
}

export interface UpdateBookingStatusDto {
  status: BookingStatus;
}

export interface FilterBookingsDto {
  status?: string;
  type?: string;
  search?: string;
}

const ALLOWED_STATUSES: BookingStatus[] = ["Pending", "Confirmed", "Completed", "Cancelled"];

export const validateCreateBooking = (data: unknown): { errors?: FieldValidationError[]; value?: CreateBookingDto } => {
  const errors: FieldValidationError[] = [];
  const body = (data || {}) as Record<string, unknown>;

  if (!body.clientName || typeof body.clientName !== "string" || body.clientName.trim().length === 0) {
    errors.push({ field: "clientName", message: "Client name is required" });
  }

  if (!body.phone || typeof body.phone !== "string" || body.phone.trim().length === 0) {
    errors.push({ field: "phone", message: "Phone number is required" });
  }

  if (!body.services || !Array.isArray(body.services) || body.services.length === 0) {
    errors.push({ field: "services", message: "At least one service item is required" });
  }

  if (errors.length > 0) {
    return { errors };
  }

  const rawServices = body.services as unknown[];
  const services: BookingServiceItem[] = rawServices.map((s) => {
    const item = (s || {}) as Record<string, unknown>;
    return {
      title: String(item.title || "Beauty Service"),
      price: Number(item.price) || 0,
      quantity: Number(item.quantity) || 1,
    };
  });

  const calculatedTotal = services.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return {
    value: {
      clientName: (body.clientName as string).trim(),
      phone: (body.phone as string).trim(),
      altPhone: typeof body.altPhone === "string" ? body.altPhone.trim() : undefined,
      serviceType: body.serviceType === "studio" ? "studio" : "home",
      address: typeof body.address === "string" && body.address.trim() ? body.address.trim() : "Bahadurpally",
      date: typeof body.date === "string" && body.date.trim() ? body.date.trim() : "Today",
      timeSlot: typeof body.timeSlot === "string" && body.timeSlot.trim() ? body.timeSlot.trim() : "10:00 AM - 12:00 PM",
      services,
      totalAmount: body.totalAmount !== undefined ? Number(body.totalAmount) : calculatedTotal,
      notes: typeof body.notes === "string" ? body.notes.trim() : undefined,
    },
  };
};

export const validateUpdateBookingStatus = (data: unknown): { errors?: FieldValidationError[]; value?: UpdateBookingStatusDto } => {
  const errors: FieldValidationError[] = [];
  const body = (data || {}) as Record<string, unknown>;
  const status = body.status as BookingStatus;

  if (!status || !ALLOWED_STATUSES.includes(status)) {
    errors.push({
      field: "status",
      message: `Invalid status. Must be one of: ${ALLOWED_STATUSES.join(", ")}`,
    });
  }

  if (errors.length > 0) {
    return { errors };
  }

  return { value: { status } };
};
