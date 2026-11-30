import { Router } from "express";
import { adminBookingController } from "../../controllers/admin/booking.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import { authenticateToken, requireAdmin } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get("/", asyncWrapper(adminBookingController.getBookings));
router.get("/:id", asyncWrapper(adminBookingController.getBookingById));
router.patch("/:id/status", asyncWrapper(adminBookingController.updateBookingStatus));

export default router;
