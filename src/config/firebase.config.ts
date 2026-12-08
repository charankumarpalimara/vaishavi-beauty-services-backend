import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  initializeApp,
  getApps,
  cert,
  type App,
  type ServiceAccount,
} from "firebase-admin/app";
import config from "./env.config.js";
import logger from "../utils/logger.js";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(currentDir, "../..");

function resolveCredentialFile(credPath: string): string | null {
  if (!credPath) return null;
  const candidates = [
    credPath,
    path.resolve(process.cwd(), credPath),
    path.resolve(backendRoot, credPath),
    path.resolve(backendRoot, "firebase-service-account.json"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function initFirebaseAdmin(): App | null {
  const existingApps = getApps();
  if (existingApps.length > 0) {
    return existingApps[0] ?? null;
  }

  try {
    const rawJson = config.FIREBASE_SERVICE_ACCOUNT_JSON.trim();
    if (rawJson) {
      const parsed = JSON.parse(rawJson) as ServiceAccount;
      const app = initializeApp({
        credential: cert(parsed),
        projectId: config.FIREBASE_PROJECT_ID,
      });
      logger.info(
        `🔥 Firebase Admin initialized from FIREBASE_SERVICE_ACCOUNT_JSON (${config.FIREBASE_PROJECT_ID})`
      );
      return app;
    }

    const resolvedPath = resolveCredentialFile(
      config.GOOGLE_APPLICATION_CREDENTIALS.trim()
    );
    if (resolvedPath) {
      const parsed = JSON.parse(
        fs.readFileSync(resolvedPath, "utf8")
      ) as ServiceAccount;
      const app = initializeApp({
        credential: cert(parsed),
        projectId: config.FIREBASE_PROJECT_ID,
      });
      logger.info(
        `🔥 Firebase Admin initialized from service account file (${config.FIREBASE_PROJECT_ID})`
      );
      return app;
    }

    logger.warn(
      "⚠️ Firebase Admin service account not configured (set FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS to enable FCM push notifications)."
    );
    return null;
  } catch (err) {
    logger.error("❌ Failed to initialize Firebase Admin:", err);
    return null;
  }
}

export const firebaseAdminApp: App | null = initFirebaseAdmin();
