import { Router } from "express";
import { adminServiceController } from "../../controllers/admin/service.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import { authenticateToken, requireAdmin } from "../../middlewares/auth.middleware.js";
import { multerMemoryUpload, uploadBinaryToCloudinary } from "../../middlewares/uploadMiddleware.js";

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get("/", asyncWrapper(adminServiceController.getServices));
router.get("/stats", asyncWrapper(adminServiceController.getServiceStats));
router.post(
  "/",
  multerMemoryUpload.single("image"),
  uploadBinaryToCloudinary("vaishnavi-beauty/services"),
  asyncWrapper(adminServiceController.createService)
);
router.patch(
  "/:id",
  multerMemoryUpload.single("image"),
  uploadBinaryToCloudinary("vaishnavi-beauty/services"),
  asyncWrapper(adminServiceController.updateService)
);
router.patch("/:id/price", asyncWrapper(adminServiceController.updatePrice));
router.delete("/:id", asyncWrapper(adminServiceController.deleteService));

export default router;
