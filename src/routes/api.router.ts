import { Router, Request, Response } from "express";
import adminRouter from "./admin/index.js";
import userRouter from "./user/index.js";
import uploadRouter from "./upload.routes.js";
import {
  adminAuthController,
  adminBookingController,
  adminCategoryController,
  adminServiceController,
  adminSlotController,
  adminBannerController,
} from "../controllers/admin/index.js";
import {
  userAuthController,
  userProfileController,
  userBookingController,
  userCategoryController,
  userServiceController,
  userSlotController,
  userBannerController,
  userHomeController,
} from "../controllers/user/index.js";
import { asyncWrapper } from "../utils/asyncWrapper.js";
import { authenticateToken, requireAdmin } from "../middlewares/auth.middleware.js";
import { multerMemoryUpload, uploadBinaryToR2 } from "../middlewares/uploadMiddleware.js";
import config from "../config/env.config.js";

const apiRouter = Router();

// Health Check Endpoint
apiRouter.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "Vaishnavi Beauty Backend API",
    environment: config.NODE_ENV,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// 🔒 ADMIN MODULE ROUTES (/api/admin/*)
// ==========================================
apiRouter.use("/admin", adminRouter);

// ==========================================
// 👤 USER / CLIENT MODULE ROUTES (/api/user/*)
// ==========================================
apiRouter.use("/user", userRouter);

// ==========================================
// 📁 UPLOAD MODULE ROUTES (/api/upload/*)
// ==========================================
apiRouter.use("/upload", uploadRouter);

// ==========================================
// 🔑 CENTRAL AUTH ROUTES (/api/auth)
// ==========================================
apiRouter.post(
  "/auth/login",
  asyncWrapper(async (req: Request, res: Response) => {
    if (req.body?.username && !req.body?.phone && !req.body?.email) {
      return adminAuthController.login(req, res);
    }
    return userAuthController.login(req, res);
  })
);

apiRouter.post("/auth/user-login", asyncWrapper(userAuthController.login));
apiRouter.post("/auth/forgot-password", asyncWrapper(userAuthController.forgotPassword));
apiRouter.post("/auth/verify-reset-otp", asyncWrapper(userAuthController.verifyResetOtp));
apiRouter.post("/auth/reset-password", asyncWrapper(userAuthController.resetPassword));

apiRouter.get(
  "/auth/me",
  authenticateToken,
  asyncWrapper(async (req: Request, res: Response) => {
    if (req.user?.role === "admin") {
      return adminAuthController.getMe(req, res);
    }
    return userProfileController.getProfile(req, res);
  })
);

// ==========================================
// 🌐 DIRECT CATALOG ROUTES (Public / Client / Admin Aliases)
// ==========================================

// Aggregated Home Data (Banners + Categories + Services)
apiRouter.get("/home", asyncWrapper(userHomeController.getHomeData));
apiRouter.get("/home/website", asyncWrapper(userHomeController.getWebsiteHome));

// Categories
apiRouter.get("/categories", asyncWrapper(userCategoryController.getCategories));
apiRouter.get(
  "/categories/admin",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminCategoryController.getCategories)
);
apiRouter.post(
  "/categories/admin",
  authenticateToken,
  requireAdmin,
  multerMemoryUpload.single("image"),
  uploadBinaryToR2("vaishnavi-beauty/categories"),
  asyncWrapper(adminCategoryController.createCategory)
);
apiRouter.patch(
  "/categories/admin/:id",
  authenticateToken,
  requireAdmin,
  multerMemoryUpload.single("image"),
  uploadBinaryToR2("vaishnavi-beauty/categories"),
  asyncWrapper(adminCategoryController.updateCategory)
);
apiRouter.delete(
  "/categories/admin/:id",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminCategoryController.deleteCategory)
);
apiRouter.get("/categories/:id", asyncWrapper(userCategoryController.getCategoryById));

// Services
apiRouter.get("/services", asyncWrapper(userServiceController.getServices));
apiRouter.get(
  "/services/admin",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminServiceController.getServices)
);
apiRouter.get(
  "/services/admin/stats",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminServiceController.getServiceStats)
);
apiRouter.post(
  "/services/admin",
  authenticateToken,
  requireAdmin,
  multerMemoryUpload.single("image"),
  uploadBinaryToR2("vaishnavi-beauty/services"),
  asyncWrapper(adminServiceController.createService)
);
apiRouter.patch(
  "/services/admin/:id",
  authenticateToken,
  requireAdmin,
  multerMemoryUpload.single("image"),
  uploadBinaryToR2("vaishnavi-beauty/services"),
  asyncWrapper(adminServiceController.updateService)
);
apiRouter.patch(
  "/services/admin/:id/price",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminServiceController.updatePrice)
);
apiRouter.delete(
  "/services/admin/:id",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminServiceController.deleteService)
);
apiRouter.get("/services/:id", asyncWrapper(userServiceController.getServiceById));

// Bookings
apiRouter.post("/bookings", asyncWrapper(userBookingController.createBooking));
apiRouter.get("/bookings/my", authenticateToken, asyncWrapper(userBookingController.getMyBookings));
apiRouter.get(
  "/bookings/admin",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminBookingController.getBookings)
);
apiRouter.get(
  "/bookings/admin/:id",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminBookingController.getBookingById)
);
apiRouter.patch(
  "/bookings/admin/:id/status",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminBookingController.updateBookingStatus)
);
apiRouter.get("/bookings/:id", asyncWrapper(userBookingController.getBookingById));

// Slots
apiRouter.get("/slots", asyncWrapper(userSlotController.getSlots));
apiRouter.get("/slots/availability", asyncWrapper(userSlotController.getAvailability));
apiRouter.get("/slots/availability/:year/:month", asyncWrapper(userSlotController.getAvailability));
apiRouter.get(
  "/slots/admin",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminSlotController.getSlots)
);
apiRouter.put(
  "/slots/admin",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminSlotController.updateSlots)
);
apiRouter.patch(
  "/slots/admin",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminSlotController.updateSlots)
);
apiRouter.post(
  "/slots/admin/block-date",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminSlotController.blockDate)
);

// Banners
apiRouter.get("/banners", asyncWrapper(userBannerController.getBanners));
apiRouter.get(
  "/banners/admin",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminBannerController.getBanners)
);
apiRouter.post(
  "/banners/admin",
  authenticateToken,
  requireAdmin,
  multerMemoryUpload.single("image"),
  uploadBinaryToR2("vaishnavi-beauty/banners"),
  asyncWrapper(adminBannerController.createBanner)
);
apiRouter.patch(
  "/banners/admin/:id",
  authenticateToken,
  requireAdmin,
  multerMemoryUpload.single("image"),
  uploadBinaryToR2("vaishnavi-beauty/banners"),
  asyncWrapper(adminBannerController.updateBanner)
);
apiRouter.delete(
  "/banners/admin/:id",
  authenticateToken,
  requireAdmin,
  asyncWrapper(adminBannerController.deleteBanner)
);

export default apiRouter;
