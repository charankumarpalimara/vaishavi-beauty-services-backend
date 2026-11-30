import { Router } from "express";
import { userSlotController } from "../../controllers/user/slot.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const router = Router();

router.get("/", asyncWrapper(userSlotController.getSlots));
router.get("/availability", asyncWrapper(userSlotController.getAvailability));
router.get("/availability/:year/:month", asyncWrapper(userSlotController.getAvailability));

export default router;
