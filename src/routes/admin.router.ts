import { Router, Request, Response } from "express";
import { authenticateToken, requireAdmin } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncWrapper } from "../utils/asyncWrapper.js";

// Controllers
import { authController } from "../modules/auth/auth.controller.js";
import { validateAdminLogin } from "../modules/auth/auth.dto.js";
import { servicesController } from "../modules/services/services.controller.js";
import { validateCreateService, validateUpdateService, validateUpdateServicePrice } from "../modules/services/services.dto.js";
import { categoriesController } from "../modules/categories/categories.controller.js";
import { validateCreateCategory, validateUpdateCategory } from "../modules/categories/categories.dto.js";
import { bookingsController } from "../modules/bookings/bookings.controller.js";
import { validateUpdateBookingStatus } from "../modules/bookings/bookings.dto.js";
import { slotsController } from "../modules/slots/slots.controller.js";
import { validateUpdateSlotSettings, validateToggleDateBlock } from "../modules/slots/slots.dto.js";
import { usersController } from "../modules/users/users.controller.js";
import { uploadController } from "../modules/upload/upload.controller.js";
import multer from "multer";

const adminRouter = Router();

// ==========================================
// 1. PUBLIC ADMIN AUTH ROUTE
// ==========================================
adminRouter.post(
  "/auth/login",
  validate(validateAdminLogin, "body"),
  asyncWrapper(authController.adminLogin)
);

// ==========================================
// 🔒 MANDATORY TOKEN & ADMIN VALIDATION
// All routes below this line REQUIRE a valid JWT token with admin role
// ==========================================
adminRouter.use(authenticateToken);
adminRouter.use(requireAdmin);

// Auth Profile
adminRouter.get("/auth/me", asyncWrapper(authController.getMe));

// ------------------------------------------
// 👥 ADMIN CLIENT USER MANAGEMENT
// ------------------------------------------
adminRouter.get("/users", asyncWrapper(usersController.getAllUsers));

// ------------------------------------------
// 📋 ADMIN BOOKINGS MANAGEMENT
// ------------------------------------------
adminRouter.get("/bookings", asyncWrapper(bookingsController.getAllBookings));
adminRouter.get("/bookings/:id", asyncWrapper(bookingsController.getBookingById));
adminRouter.patch(
  "/bookings/:id/status",
  validate(validateUpdateBookingStatus, "body"),
  asyncWrapper(bookingsController.updateBookingStatus)
);

// ------------------------------------------
// 💄 ADMIN SERVICES MANAGEMENT
// ------------------------------------------
adminRouter.get("/services", asyncWrapper(servicesController.getAdminServices));
adminRouter.get("/services/stats", asyncWrapper(servicesController.getAdminStats));
adminRouter.post(
  "/services",
  validate(validateCreateService, "body"),
  asyncWrapper(servicesController.createService)
);
adminRouter.patch(
  "/services/:id",
  validate(validateUpdateService, "body"),
  asyncWrapper(servicesController.updateService)
);
adminRouter.patch(
  "/services/:id/price",
  validate(validateUpdateServicePrice, "body"),
  asyncWrapper(servicesController.updatePrice)
);
adminRouter.delete("/services/:id", asyncWrapper(servicesController.deleteService));

// ------------------------------------------
// 🌸 ADMIN CATEGORIES MANAGEMENT
// ------------------------------------------
adminRouter.get("/categories", asyncWrapper(categoriesController.getAllCategories));
adminRouter.get("/categories/:id", asyncWrapper(categoriesController.getCategoryById));
adminRouter.post(
  "/categories",
  validate(validateCreateCategory, "body"),
  asyncWrapper(categoriesController.createCategory)
);
adminRouter.patch(
  "/categories/:id",
  validate(validateUpdateCategory, "body"),
  asyncWrapper(categoriesController.updateCategory)
);
adminRouter.delete("/categories/:id", asyncWrapper(categoriesController.deleteCategory));

// ------------------------------------------
// ⏰ ADMIN SLOTS & CONTROLS MANAGEMENT
// ------------------------------------------
adminRouter.get("/slots", asyncWrapper(slotsController.getSettings));
adminRouter.patch(
  "/slots",
  validate(validateUpdateSlotSettings, "body"),
  asyncWrapper(slotsController.updateSettings)
);
adminRouter.post(
  "/slots/block-date",
  validate(validateToggleDateBlock, "body"),
  asyncWrapper(slotsController.toggleBlockDate)
);

// ------------------------------------------
// ☁️ ADMIN MEDIA UPLOAD
// ------------------------------------------
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});
adminRouter.post(
  "/upload",
  upload.single("image"),
  asyncWrapper(uploadController.uploadImage)
);

export default adminRouter;
