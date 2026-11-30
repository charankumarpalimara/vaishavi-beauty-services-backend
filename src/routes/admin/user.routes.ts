import { Router } from "express";
import { adminUserController } from "../../controllers/admin/user.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import { authenticateToken, requireAdmin } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get("/", asyncWrapper(adminUserController.getUsers));
router.get("/:id", asyncWrapper(adminUserController.getUserById));

export default router;
