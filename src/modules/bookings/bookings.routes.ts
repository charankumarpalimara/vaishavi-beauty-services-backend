import { Router } from "express";
import { bookingsController } from "./bookings.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { validateCreateBooking, validateUpdateBookingStatus } from "./bookings.dto.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const router = Router();

// GET /api/bookings - List bookings with filters
router.get("/", asyncWrapper(bookingsController.getAllBookings));

// GET /api/bookings/:id - Single booking
router.get("/:id", asyncWrapper(bookingsController.getBookingById));

// POST /api/bookings - Create new booking
router.post(
  "/",
  validate(validateCreateBooking, "body"),
  asyncWrapper(bookingsController.createBooking)
);

// PATCH /api/bookings/:id/status - Update booking status
router.patch(
  "/:id/status",
  validate(validateUpdateBookingStatus, "body"),
  asyncWrapper(bookingsController.updateBookingStatus)
);

export default router;
