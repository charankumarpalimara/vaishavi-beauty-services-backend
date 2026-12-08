import { Router } from "express";
import { adminNotificationController } from "../../controllers/admin/notification.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import {
  authenticateToken,
  requireAdmin,
} from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get("/", asyncWrapper(adminNotificationController.getNotifications));
router.post("/send", asyncWrapper(adminNotificationController.sendNotification));

export default router;
