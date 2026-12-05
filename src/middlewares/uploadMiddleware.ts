import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { uploadService } from "../services/upload.service.js";
import logger from "../utils/logger.js";

// Memory storage for direct streaming to Cloudflare R2
export const multerMemoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
});

/**
 * Middleware that takes any binary file attached via multer, uploads it directly
 * to Cloudflare R2 in the specified folder, and injects the resulting public
 * R2 URL into req.body.imageUrl (and req.body.image) before downstream validation/controllers.
 */
export const uploadBinaryToR2 = (folder = "vaishnavi-beauty") => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (req.file) {
        const result = await uploadService.uploadImageBuffer(
          req.file.buffer,
          folder,
          req.file.mimetype,
          req.file.originalname
        );
        req.body.imageUrl = result.secureUrl;
        req.body.image = result.secureUrl;
        logger.info(
          `☁️ Binary file '${req.file.originalname}' uploaded to R2: ${result.secureUrl}`
        );
      }
      next();
    } catch (err) {
      next(err);
    }
  };
};
