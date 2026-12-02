import { Router } from "express";
import { userHomeController } from "../../controllers/user/home.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const router = Router();

router.get("/", asyncWrapper(userHomeController.getHomeData));

export default router;
