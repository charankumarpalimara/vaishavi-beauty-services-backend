import { Router } from "express";
import { userBannerController } from "../../controllers/user/banner.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const router = Router();

router.get("/", asyncWrapper(userBannerController.getBanners));

export default router;
