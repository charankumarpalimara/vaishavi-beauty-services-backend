import { Router } from "express";
import { bannersController } from "./banners.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const router = Router();

// GET /api/banners - Public active banners
router.get("/", asyncWrapper(bannersController.getActiveBanners));

// GET /api/banners/:id - Public banner by id
router.get("/:id", asyncWrapper(bannersController.getBannerById));

export default router;
