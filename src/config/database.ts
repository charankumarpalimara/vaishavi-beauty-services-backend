import mongoose from "mongoose";
import config from "./env.config.js";
import logger from "../utils/logger.js";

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
    return true;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    logger.warn(`⚠️ MongoDB connection could not be established (${errorMsg}).`);
    logger.warn(`💡 Running with in-memory persistence fallback. (Start MongoDB on ${config.MONGODB_URI} to persist data).`);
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
