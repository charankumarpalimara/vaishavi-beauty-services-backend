import { Router } from "express";
import { userCategoryController } from "../../controllers/user/category.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const router = Router();

router.get("/", asyncWrapper(userCategoryController.getCategories));
router.get("/:id", asyncWrapper(userCategoryController.getCategoryById));

export default router;
