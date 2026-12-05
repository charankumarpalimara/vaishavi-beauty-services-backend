import crypto from "crypto";
import path from "path";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import r2Client from "../config/r2.config.js";
import config from "../config/env.config.js";
import { BadRequestError } from "../errors/badRequestError.js";
import logger from "../utils/logger.js";

export interface R2UploadResult {
  url: string;
  secureUrl: string;
  key: string;
  publicId: string;
  format: string;
  bytes: number;
}

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const MAX_PRESIGN_EXPIRY_SECONDS = 604800; // 7 days (S3/R2 SigV4 max)

export class UploadService {
  public async getAccessibleUrl(key: string): Promise<string> {
    const customBase = config.CLOUDFLARE_R2_PUBLIC_URL.trim().replace(/\/+$/, "");
    if (customBase) {
      return `${customBase}/${key}`;
    }

    return getSignedUrl(
      r2Client,
      new GetObjectCommand({
        Bucket: config.CLOUDFLARE_R2_BUCKET,
        Key: key,
      }),
      { expiresIn: MAX_PRESIGN_EXPIRY_SECONDS }
    );
  }

  public async refreshR2UrlIfNeeded(url?: string | null): Promise<string | undefined> {
    if (!url) return undefined;
    const customBase = config.CLOUDFLARE_R2_PUBLIC_URL.trim().replace(/\/+$/, "");
    if (customBase) return url;

    const pathStylePrefix = `https://${config.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com/${config.CLOUDFLARE_R2_BUCKET}/`;
    const virtualHostPrefix = `https://${config.CLOUDFLARE_R2_BUCKET}.${config.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com/`;

    let keyWithQuery: string | undefined;
    if (url.startsWith(virtualHostPrefix)) {
      keyWithQuery = url.slice(virtualHostPrefix.length);
    } else if (url.startsWith(pathStylePrefix)) {
      keyWithQuery = url.slice(pathStylePrefix.length);
    } else {
      return url;
    }

    const keyWithoutQuery = keyWithQuery.split("?")[0];
    if (!keyWithoutQuery) return url;
    return this.getAccessibleUrl(decodeURIComponent(keyWithoutQuery));
  }

  private resolveExtension(mimeType?: string, originalName?: string): string {
    if (mimeType && MIME_TO_EXT[mimeType.toLowerCase()]) {
      return MIME_TO_EXT[mimeType.toLowerCase()];
    }
    if (originalName) {
      const ext = path.extname(originalName).replace(/^\./, "").toLowerCase();
      if (ext) return ext;
    }
    return "jpg";
  }

  public async uploadImageBuffer(
    buffer: Buffer,
    folder: string = "vaishnavi-beauty",
    mimeType: string = "image/jpeg",
    originalName?: string
  ): Promise<R2UploadResult> {
    if (!buffer || buffer.length === 0) {
      throw new BadRequestError("No file buffer provided for upload");
    }

    const cleanFolder = folder.replace(/^\/+|\/+$/g, "") || "vaishnavi-beauty";
    const ext = this.resolveExtension(mimeType, originalName);
    const key = `${cleanFolder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

    try {
      await r2Client.send(
        new PutObjectCommand({
          Bucket: config.CLOUDFLARE_R2_BUCKET,
          Key: key,
          Body: buffer,
          ContentType: mimeType || "application/octet-stream",
        })
      );

      const accessibleUrl = await this.getAccessibleUrl(key);
      return {
        url: accessibleUrl,
        secureUrl: accessibleUrl,
        key,
        publicId: key,
        format: ext,
        bytes: buffer.length,
      };
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Unknown R2 upload error";
      logger.error("Cloudflare R2 upload failed:", error);
      throw new BadRequestError(`Cloudflare R2 upload failed: ${message}`);
    }
  }

  public async uploadBase64(
    base64String: string,
    folder: string = "vaishnavi-beauty"
  ): Promise<R2UploadResult> {
    if (!base64String) {
      throw new BadRequestError("No base64 string provided for upload");
    }

    let mimeType = "image/jpeg";
    let base64Data = base64String.trim();
    const dataUriMatch = base64Data.match(/^data:([^;]+);base64,(.+)$/s);
    if (dataUriMatch) {
      mimeType = dataUriMatch[1];
      base64Data = dataUriMatch[2];
    }

    const buffer = Buffer.from(base64Data, "base64");
    return this.uploadImageBuffer(buffer, folder, mimeType);
  }
}

export const uploadService = new UploadService();
