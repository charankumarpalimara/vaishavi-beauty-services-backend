export * from "./auth.types.js";
export * from "../models/index.js";
export * from "../constants/httpStatusCodes.js";
export * from "../utils/apiResponse.js";

import {
  IBooking,
  IService,
  ICategory,
  IAdmin,
  IUser,
  ISlotSettings,
  IDayScheduleConfig,
  IDaySlotItem,
  IBanner,
} from "../models/index.js";

export type BookingRecord = IBooking;
export type ServiceItem = IService;
export type CategoryItem = ICategory;
export type AdminEntity = IAdmin;
export type UserEntity = IUser;
export type SlotAvailability = ISlotSettings;
export type DayScheduleConfig = IDayScheduleConfig;
export type DaySlotItem = IDaySlotItem;
export type BannerEntity = IBanner;
export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";
export type ServiceLocationType = "home" | "studio";
