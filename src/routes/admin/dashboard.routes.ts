import { Router } from "express";
import { adminDashboardController } from "../../controllers/admin/dashboard.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import {
  authenticateToken,
  requireAdmin,
} from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get("/", asyncWrapper(adminDashboardController.getOverview));

export default router;
