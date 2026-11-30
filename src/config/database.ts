import mongoose from "mongoose";
import config from "./env.config.js";
import logger from "../utils/logger.js";
import { InternalServerError } from "../errors/internalServerError.js";

let isConnected = false;

export const connectDatabase = async (): Promise<boolean> => {
  if (isConnected) {
    return true;
  }

  try {
    mongoose.connection.on("connected", () => {
      logger.info(`🍃 MongoDB connected successfully to ${mongoose.connection.name}`);
    });

    mongoose.connection.on("error", (err) => {
      logger.error("❌ MongoDB connection error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      logger.warn("⚠️ MongoDB connection disconnected.");
      isConnected = false;
    });

    await mongoose.connect(config.MONGODB_URI, {
      serverSelectionTimeoutMS: 4000,
      autoIndex: config.isDevelopment,
    });

    isConnected = true;
    // Auto-seed initial data if collections are empty
    import("./seed.js").then(({ seedDatabase }) => {
      seedDatabase().catch((e) => logger.warn("Seed error:", e));
    });
    return true;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    logger.error(`❌ MongoDB connection could not be established (${errorMsg}).`);
    return false;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
    logger.info("🍃 MongoDB connection closed.");
  }
};

export const isDatabaseConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};

export const ensureDatabaseConnected = (): void => {
  if (!isDatabaseConnected()) {
    throw new InternalServerError("Database connection unavailable. Please try again shortly.");
  }
};
