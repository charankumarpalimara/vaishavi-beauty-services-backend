import { Router } from "express";
import { userHomeController } from "../../controllers/user/home.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const router = Router();

router.get("/", asyncWrapper(userHomeController.getHomeData));

router.get("/website", asyncWrapper(userHomeController.getWebsiteHome));

router.get("/sections/:id/services", asyncWrapper(userHomeController.getSectionServices));

export default router;
