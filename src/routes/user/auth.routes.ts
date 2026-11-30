import { Router } from "express";
import { userAuthController } from "../../controllers/user/auth.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const router = Router();

router.post("/login", asyncWrapper(userAuthController.login));
router.post("/register", asyncWrapper(userAuthController.register));

export default router;
