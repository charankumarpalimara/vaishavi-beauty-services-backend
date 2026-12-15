import { Request, Response } from "express";
import {
  BookingModel,
  UserModel,
  ServiceModel,
  CategoryModel,
} from "../../models/index.js";
import { ensureDatabaseConnected } from "../../config/database.js";
import { ApiResponse } from "../../utils/apiResponse.js";

function isBookingForToday(dateStr: string | undefined, todayIso: string): boolean {
  if (!dateStr) return false;
  const trimmed = dateStr.trim();
  const lower = trimmed.toLowerCase();
  if (trimmed === todayIso || trimmed.includes(todayIso)) return true;
  if (lower === "today") return true;

  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    const yyyy = parsed.getFullYear();
    const mm = String(parsed.getMonth() + 1).padStart(2, "0");
    const dd = String(parsed.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}` === todayIso;
  }
  return false;
}

export const adminDashboardController = {
  async getOverview(_req: Request, res: Response) {
    ensureDatabaseConnected();

    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(now.getDate()).padStart(2, "0")}`;

    const [
      allBookings,
      revenueAgg,
      totalUsers,
      activeServicesCount,
      activeCategoriesCount,
    ] = await Promise.all([
      BookingModel.find().sort({ createdAt: -1 }).lean(),
      BookingModel.aggregate([
        { $match: { status: { $not: /^cancelled$/i } } },
        { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
      ]),
      UserModel.countDocuments({ isActive: true }),
      ServiceModel.countDocuments({ isActive: { $ne: false } }),
      CategoryModel.countDocuments({ isActive: { $ne: false } }),
    ]);

    let pendingCount = 0;
    let confirmedCount = 0;
    let completedCount = 0;
    let cancelledCount = 0;

    for (const b of allBookings) {
      const s = (b.status || "").toLowerCase();
      if (s === "pending") pendingCount += 1;
      else if (s === "confirmed") confirmedCount += 1;
      else if (s === "completed") completedCount += 1;
      else if (s === "cancelled") cancelledCount += 1;
    }

    const todayBookings = allBookings.filter((b) =>
      isBookingForToday(b.date, todayIso)
    );
    const todayHomeCount = todayBookings.filter(
      (b) => b.serviceType === "home"
    ).length;
    const todayStudioCount = todayBookings.filter(
      (b) => b.serviceType === "studio"
    ).length;

    const totalBookingValue = Number(revenueAgg?.[0]?.totalRevenue || 0);

    return ApiResponse.success(res, {
      stats: {
        todayCount: todayBookings.length,
        todayHomeCount,
        todayStudioCount,
        totalBookings: allBookings.length,
        pendingCount,
        confirmedCount,
        completedCount,
        cancelledCount,
        totalBookingValue,
        totalUsers,
        activeServicesCount,
        activeCategoriesCount,
      },
      todayBookings,
      recentBookings: allBookings.slice(0, 5),
    });
  },
};

export default adminDashboardController;
