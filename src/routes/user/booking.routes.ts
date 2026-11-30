import { Router } from "express";
import { userBookingController } from "../../controllers/user/booking.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/", authenticateToken, asyncWrapper(userBookingController.createBooking));
router.get("/my", authenticateToken, asyncWrapper(userBookingController.getMyBookings));
router.get("/:id", authenticateToken, asyncWrapper(userBookingController.getBookingById));

export default router;