import { Router } from "express";
import { userProfileController } from "../../controllers/user/profile.controller.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import {
  multerMemoryUpload,
  uploadBinaryToR2,
} from "../../middlewares/uploadMiddleware.js";

const router = Router();

router.use(authenticateToken);

router.get("/", asyncWrapper(userProfileController.getProfile));
router.patch(
  "/",
  multerMemoryUpload.single("image"),
  uploadBinaryToR2("vaishnavi-beauty/profiles"),
  asyncWrapper(userProfileController.updateProfile)
);
router.put(
  "/",
  multerMemoryUpload.single("image"),
  uploadBinaryToR2("vaishnavi-beauty/profiles"),
  asyncWrapper(userProfileController.updateProfile)
);
router.patch("/password", asyncWrapper(userProfileController.updatePassword));
router.put("/password", asyncWrapper(userProfileController.updatePassword));

export default router;
