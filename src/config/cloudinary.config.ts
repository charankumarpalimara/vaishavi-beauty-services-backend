import { v2 as cloudinary } from "cloudinary";
import config from "./env.config.js";
import logger from "../utils/logger.js";

cloudinary.config({
  cloud_name: config.CLOUDINARY_CLOUD_NAME,
  api_key: config.CLOUDINARY_API_KEY,
  api_secret: config.CLOUDINARY_API_SECRET,
  secure: true,
});

logger.info(`☁️ Cloudinary initialized with API Key: ${config.CLOUDINARY_API_KEY}`);

export default cloudinary;
