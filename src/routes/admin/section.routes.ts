import { Router } from "express";
import { adminSectionController } from "../../controllers/admin/section.controller.js";
import { authenticateToken, requireAdmin } from "../../middlewares/auth.middleware.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get("/", asyncWrapper(adminSectionController.getSections));
router.get("/stats", asyncWrapper(adminSectionController.getSectionStats));
router.post("/", asyncWrapper(adminSectionController.createSection));
router.patch("/:id", asyncWrapper(adminSectionController.updateSection));
router.patch("/:id/toggle", asyncWrapper(adminSectionController.toggleSection));
router.delete("/:id", asyncWrapper(adminSectionController.deleteSection));

export default router;
