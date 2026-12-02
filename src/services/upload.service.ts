import https from "https";
import { UploadApiResponse, UploadApiErrorResponse } from "cloudinary";
import cloudinary from "../config/cloudinary.config.js";
import { BadRequestError } from "../errors/badRequestError.js";
import logger from "../utils/logger.js";

const ipv4HttpsAgent = new https.Agent({
  family: 4,
  keepAlive: false,
});

export interface CloudinaryUploadResult {
  url: string;
  secureUrl: string;
  publicId: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

export class UploadService {
  public async uploadImageBuffer(
    buffer: Buffer,
    folder: string = "vaishnavi-beauty"
  ): Promise<CloudinaryUploadResult> {
    if (!buffer || buffer.length === 0) {
      throw new BadRequestError("No file buffer provided for upload");
    }

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
          transformation: [{ quality: "auto" }, { fetch_format: "auto" }],
          timeout: 60000,
          agent: ipv4HttpsAgent,
        },
        (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
          if (error || !result) {
            logger.error("Cloudinary upload failed:", error);
            return reject(
              new BadRequestError(`Cloudinary upload failed: ${error?.message || "Unknown error"}`)
            );
          }

          resolve({
            url: result.url,
            secureUrl: result.secure_url,
            publicId: result.public_id,
            format: result.format,
            width: result.width,
            height: result.height,
            bytes: result.bytes,
          });
        }
      );

      uploadStream.end(buffer);
    });
  }

  public async uploadBase64(
    base64String: string,
    folder: string = "vaishnavi-beauty"
  ): Promise<CloudinaryUploadResult> {
    if (!base64String) {
      throw new BadRequestError("No base64 string provided for upload");
    }

    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload(
        base64String,
        {
          folder,
          resource_type: "image",
          transformation: [{ quality: "auto" }, { fetch_format: "auto" }],
          timeout: 60000,
          agent: ipv4HttpsAgent,
        },
        (error, result) => {
          if (error || !result) {
            logger.error("Cloudinary base64 upload failed:", error);
            return reject(
              new BadRequestError(`Cloudinary upload failed: ${error?.message || "Unknown error"}`)
            );
          }

          resolve({
            url: result.url,
            secureUrl: result.secure_url,
            publicId: result.public_id,
            format: result.format,
            width: result.width,
            height: result.height,
            bytes: result.bytes,
          });
        }
      );
    });
  }
}

export const uploadService = new UploadService();
