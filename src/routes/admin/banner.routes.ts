import { Router } from "express";
import { adminBannerController } from "../../controllers/admin/banner.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import { authenticateToken, requireAdmin } from "../../middlewares/auth.middleware.js";
import { multerMemoryUpload, uploadBinaryToCloudinary } from "../../middlewares/uploadMiddleware.js";

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get("/", asyncWrapper(adminBannerController.getBanners));
router.post(
  "/",
  multerMemoryUpload.single("image"),
  uploadBinaryToCloudinary("vaishnavi-beauty/banners"),
  asyncWrapper(adminBannerController.createBanner)
);
router.patch(
  "/:id",
  multerMemoryUpload.single("image"),
  uploadBinaryToCloudinary("vaishnavi-beauty/banners"),
  asyncWrapper(adminBannerController.updateBanner)
);
router.delete("/:id", asyncWrapper(adminBannerController.deleteBanner));

export default router;
