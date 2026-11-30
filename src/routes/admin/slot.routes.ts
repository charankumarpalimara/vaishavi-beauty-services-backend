import { Router } from "express";
import { adminSlotController } from "../../controllers/admin/slot.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import { authenticateToken, requireAdmin } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get("/", asyncWrapper(adminSlotController.getSlots));
router.put("/", asyncWrapper(adminSlotController.updateSlots));
router.patch("/", asyncWrapper(adminSlotController.updateSlots));
router.post("/block-date", asyncWrapper(adminSlotController.blockDate));

export default router;
