import { Router } from "express";
import { adminCategoryController } from "../../controllers/admin/category.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import { authenticateToken, requireAdmin } from "../../middlewares/auth.middleware.js";
import { multerMemoryUpload, uploadBinaryToCloudinary } from "../../middlewares/uploadMiddleware.js";

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get("/", asyncWrapper(adminCategoryController.getCategories));
router.post(
  "/",
  multerMemoryUpload.single("image"),
  uploadBinaryToCloudinary("vaishnavi-beauty/categories"),
  asyncWrapper(adminCategoryController.createCategory)
);
router.patch(
  "/:id",
  multerMemoryUpload.single("image"),
  uploadBinaryToCloudinary("vaishnavi-beauty/categories"),
  asyncWrapper(adminCategoryController.updateCategory)
);
router.delete("/:id", asyncWrapper(adminCategoryController.deleteCategory));

export default router;
