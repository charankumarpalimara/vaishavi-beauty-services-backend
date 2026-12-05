import { Router } from "express";
import multer from "multer";
import { uploadController } from "../controllers/upload.controller.js";
import { asyncWrapper } from "../utils/asyncWrapper.js";
import { BadRequestError } from "../errors/badRequestError.js";

const router = Router();

// Configure Multer memory storage (buffer in RAM for direct Cloudflare R2 upload)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit
  },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new BadRequestError("Only image files (JPEG, PNG, WEBP, AVIF) are allowed"));
    }
    cb(null, true);
  },
});

// Single file upload endpoint (accepts either field 'image' or 'file')
router.post(
  "/",
  upload.single("image"),
  asyncWrapper(uploadController.uploadImage)
);

router.post(
  "/image",
  upload.single("file"),
  asyncWrapper(uploadController.uploadImage)
);

export default router;
