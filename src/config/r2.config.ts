import { S3Client } from "@aws-sdk/client-s3";
import config from "./env.config.js";
import logger from "../utils/logger.js";

export const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${config.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: config.CLOUDFLARE_R2_ACCESS_KEY,
    secretAccessKey: config.CLOUDFLARE_R2_SECRET_KEY,
  },
});

logger.info(
  `☁️ Cloudflare R2 initialized for bucket '${config.CLOUDFLARE_R2_BUCKET}'`
);

export default r2Client;
