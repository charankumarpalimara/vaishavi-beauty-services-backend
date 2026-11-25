import { Router } from "express";
import { authController } from "./auth.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { validateAdminLogin, validateUserLogin } from "./auth.dto.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const router = Router();

// POST /api/auth/login - Admin Login
router.post(
  "/login",
  validate(validateAdminLogin, "body"),
  asyncWrapper(authController.adminLogin)
);

// POST /api/auth/user-login - User Client Login
router.post(
  "/user-login",
  validate(validateUserLogin, "body"),
  asyncWrapper(authController.userLogin)
);

// GET /api/auth/me - Current User Profile (Token protected)
router.get("/me", authenticateToken, asyncWrapper(authController.getMe));

export default router;
