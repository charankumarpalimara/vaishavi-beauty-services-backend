import { Router } from "express";
import { userServiceController } from "../../controllers/user/service.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const router = Router();

router.get("/", asyncWrapper(userServiceController.getServices));
router.get("/:id", asyncWrapper(userServiceController.getServiceById));

export default router;
