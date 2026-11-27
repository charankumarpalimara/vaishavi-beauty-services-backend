import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { uploadService } from "../modules/upload/upload.service.js";
import logger from "../utils/logger.js";

// Memory storage for direct streaming to Cloudinary
export const multerMemoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
});

/**
 * Middleware that takes any binary file attached via multer, streams it directly
 * to Cloudinary in the specified folder, and injects the resulting secure HTTPS
 * Cloudinary URL into req.body.imageUrl (and req.body.image) before downstream validation/controllers.
 */
export const uploadBinaryToCloudinary = (folder = "vaishnavi-beauty") => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (req.file) {
        const result = await uploadService.uploadImageBuffer(req.file.buffer, folder);
        req.body.imageUrl = result.secureUrl;
        req.body.image = result.secureUrl;
        logger.info(`☁️ Binary file '${req.file.originalname}' streamed to Cloudinary: ${result.secureUrl}`);
      }
      next();
    } catch (err) {
      next(err);
    }
  };
};
