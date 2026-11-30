import { Router } from "express";
import { userProfileController } from "../../controllers/user/profile.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticateToken);

router.get("/", asyncWrapper(userProfileController.getProfile));
router.patch("/", asyncWrapper(userProfileController.updateProfile));
router.put("/", asyncWrapper(userProfileController.updateProfile));

export default router;
