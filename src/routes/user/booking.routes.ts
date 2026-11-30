import { Router } from "express";
import { userBookingController } from "../../controllers/user/booking.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const router = Router();

router.post("/", asyncWrapper(userBookingController.createBooking));
router.get("/my", asyncWrapper(userBookingController.getMyBookings));

export default router;
