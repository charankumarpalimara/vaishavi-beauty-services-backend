import { Router, Request, Response } from "express";
import { validate } from "../middlewares/validate.middleware.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { asyncWrapper } from "../utils/asyncWrapper.js";

// Controllers
import { authController } from "../modules/auth/auth.controller.js";
import { validateUserLogin } from "../modules/auth/auth.dto.js";
import { usersController } from "../modules/users/users.controller.js";
import { validateRegisterUser, validateUpdateUserProfile } from "../modules/users/users.dto.js";
import { categoriesController } from "../modules/categories/categories.controller.js";
import { servicesController } from "../modules/services/services.controller.js";
import { bookingsController } from "../modules/bookings/bookings.controller.js";
import { validateCreateBooking } from "../modules/bookings/bookings.dto.js";
import { slotsController } from "../modules/slots/slots.controller.js";

const userRouter = Router();

// ==========================================
// 👤 USER / CLIENT PUBLIC AUTH ROUTES
// ==========================================

// Client Login by Mobile (Auto-registers if new)
userRouter.post(
  "/auth/login",
  validate(validateUserLogin, "body"),
  asyncWrapper(authController.userLogin)
);

// Explicit Client Registration
userRouter.post(
  "/auth/register",
  validate(validateRegisterUser, "body"),
  asyncWrapper(usersController.registerUser)
);

// ==========================================
// 👤 USER PROFILE (Token Protected)
// ==========================================
userRouter.get("/profile", authenticateToken, asyncWrapper(usersController.getMyProfile));
userRouter.patch(
  "/profile",
  authenticateToken,
  validate(validateUpdateUserProfile, "body"),
  asyncWrapper(usersController.updateMyProfile)
);

// ==========================================
// 🌐 CLIENT PUBLIC BROWSING
// ==========================================

// Browse Active Categories
userRouter.get("/categories", asyncWrapper(categoriesController.getAllCategories));
userRouter.get("/categories/:id", asyncWrapper(categoriesController.getCategoryById));

// Browse Catalog Services with Filters (category, search)
userRouter.get("/services", asyncWrapper(servicesController.getAllServices));
userRouter.get("/services/:id", asyncWrapper(servicesController.getServiceById));

// Check Operating Slots & Doorstep Coverage
userRouter.get("/slots", asyncWrapper(slotsController.getSettings));

// Submit a New Booking Request
userRouter.post(
  "/bookings",
  validate(validateCreateBooking, "body"),
  asyncWrapper(bookingsController.createBooking)
);

// View Client Bookings (filter by phone)
userRouter.get(
  "/bookings/my",
  asyncWrapper(async (req: Request, res: Response) => {
    return bookingsController.getAllBookings(req, res);
  })
);

export default userRouter;
