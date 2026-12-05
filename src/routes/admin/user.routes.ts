import { Router } from "express";
import { adminUserController } from "../../controllers/admin/user.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import { authenticateToken, requireAdmin } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get("/", asyncWrapper(adminUserController.getUsers));
router.get("/stats", asyncWrapper(adminUserController.getUserStats));
router.get("/:id", asyncWrapper(adminUserController.getUserById));
router.post("/", asyncWrapper(adminUserController.createUser));
router.patch("/:id", asyncWrapper(adminUserController.updateUser));
router.put("/:id", asyncWrapper(adminUserController.updateUser));
router.patch("/:id/status", asyncWrapper(adminUserController.toggleUserStatus));
router.delete("/:id", asyncWrapper(adminUserController.deleteUser));

export default router;
