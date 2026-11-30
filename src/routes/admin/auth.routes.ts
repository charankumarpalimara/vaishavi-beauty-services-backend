import { Router } from "express";
import { adminAuthController } from "../../controllers/admin/auth.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import { authenticateToken, requireAdmin } from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/login", asyncWrapper(adminAuthController.login));
router.get("/me", authenticateToken, requireAdmin, asyncWrapper(adminAuthController.getMe));

export default router;
