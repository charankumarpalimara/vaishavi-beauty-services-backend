import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));

// Load .env from backend directory or project root
dotenv.config();
dotenv.config({ path: path.resolve(currentDir, "../../../backend/.env") });
dotenv.config({ path: path.resolve(currentDir, "../../.env") });
dotenv.config({ path: path.resolve(process.cwd(), "backend/.env") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

export interface EnvConfig {
  NODE_ENV: "development" | "production" | "test";
  PORT: number;
  HOST: string;
  CORS_ORIGIN: string | string[];
  API_PREFIX: string;
  LOG_LEVEL: "debug" | "info" | "warn" | "error";
  MONGODB_URI: string;
  CLOUDFLARE_ACCOUNT_ID: string;
  CLOUDFLARE_R2_ACCESS_KEY: string;
  CLOUDFLARE_R2_SECRET_KEY: string;
  CLOUDFLARE_R2_BUCKET: string;
  CLOUDFLARE_R2_PUBLIC_URL: string;
  FIREBASE_PROJECT_ID: string;
  FIREBASE_SERVICE_ACCOUNT_JSON: string;
  GOOGLE_APPLICATION_CREDENTIALS: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  ADMIN_USERNAME: string;
  ADMIN_PASSWORD: string;
  ADMIN_PHONE: string;
  isProduction: boolean;
  isDevelopment: boolean;
  isTest: boolean;
}

const nodeEnv = (process.env.NODE_ENV || "development") as EnvConfig["NODE_ENV"];
const port = parseInt(process.env.PORT || "5001", 10);
const rawFrontendUrl = process.env.FRONTEND_URL || "";
const corsOrigin = rawFrontendUrl
  ? rawFrontendUrl.split(",").map((o) => o.trim())
  : ["http://localhost:3000", "http://localhost:5173", "https://*.vercel.app"];

export const config: EnvConfig = {
  NODE_ENV: nodeEnv,
  PORT: isNaN(port) ? 5001 : port,
  HOST: process.env.HOST || "0.0.0.0",
  CORS_ORIGIN: corsOrigin.length === 1 ? corsOrigin[0] : corsOrigin,
  API_PREFIX: process.env.API_PREFIX || "/api",
  LOG_LEVEL: (process.env.LOG_LEVEL as EnvConfig["LOG_LEVEL"]) || "info",
  MONGODB_URI: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/vaishnavi_beauty",
  CLOUDFLARE_ACCOUNT_ID:
    process.env.CLOUDFLARE_ACCOUNT_ID || "8dcc1a8893b7d9f9e2067ed3c4c4f2b8",
  CLOUDFLARE_R2_ACCESS_KEY:
    process.env.CLOUDFLARE_R2_ACCESS_KEY || "ea31343ad0c01e4494cb677382331cff",
  CLOUDFLARE_R2_SECRET_KEY:
    process.env.CLOUDFLARE_R2_SECRET_KEY ||
    "07dbf878e3c76e3e200615fcf837c6028d260c4e916b38b1d02330e3699aad89",
  CLOUDFLARE_R2_BUCKET: process.env.CLOUDFLARE_R2_BUCKET || "yukthitech",
  CLOUDFLARE_R2_PUBLIC_URL: process.env.CLOUDFLARE_R2_PUBLIC_URL || "",
  FIREBASE_PROJECT_ID:
    process.env.FIREBASE_PROJECT_ID || "vaishnavi-beauty-services",
  FIREBASE_SERVICE_ACCOUNT_JSON: process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "",
  GOOGLE_APPLICATION_CREDENTIALS:
    process.env.GOOGLE_APPLICATION_CREDENTIALS || "",
  JWT_SECRET: process.env.JWT_SECRET || "vaishnavi_beauty_jwt_secret_key_2026_super_secure",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  ADMIN_USERNAME: process.env.ADMIN_USERNAME || "admin",
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "admin123",
  ADMIN_PHONE: process.env.ADMIN_PHONE || "9618409290",
  isProduction: nodeEnv === "production",
  isDevelopment: nodeEnv === "development",
  isTest: nodeEnv === "test",
};

export default config;
