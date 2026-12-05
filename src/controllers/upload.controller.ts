import { Request, Response } from "express";
import { uploadService } from "../services/upload.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { BadRequestError } from "../errors/badRequestError.js";

export class UploadController {
  public uploadImage = async (req: Request, res: Response): Promise<Response> => {
    if (!req.file) {
      throw new BadRequestError("Please select an image file to upload (field name: 'image' or 'file')");
    }

    const folder = typeof req.body.folder === "string" ? req.body.folder : "vaishnavi-beauty";
    const result = await uploadService.uploadImageBuffer(
      req.file.buffer,
      folder,
      req.file.mimetype,
      req.file.originalname
    );

    return ApiResponse.created(res, result, {
      message: "Image uploaded to Cloudflare R2 successfully",
    });
  };
}

export const uploadController = new UploadController();
export default uploadController;
