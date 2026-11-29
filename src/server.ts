import http from "http";
import app from "./app.js";
import config from "./config/env.config.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import logger from "./utils/logger.js";

const server = http.createServer(app);
let currentPort = config.PORT;

const startListening = (): void => {
  server.listen(currentPort, "0.0.0.0", () => {
    logger.info(`=======================================================`);
    logger.info(`🌸 Vaishnavi Beauty Backend API [${config.NODE_ENV}]`);
    logger.info(`🚀 Listening on http://0.0.0.0:${currentPort} (LAN & Localhost)`);
    logger.info(`👉 Health check:   http://localhost:${currentPort}/api/health`);
    logger.info(`👉 Admin API:      http://localhost:${currentPort}/api/admin (🔒 Token Required)`);
    logger.info(`👉 User API:       http://localhost:${currentPort}/api/user`);
    logger.info(`👉 Categories API: http://localhost:${currentPort}/api/categories`);
    logger.info(`👉 Services API:   http://localhost:${currentPort}/api/services`);
    logger.info(`👉 Bookings API:   http://localhost:${currentPort}/api/bookings`);
    logger.info(`👉 Slots API:      http://localhost:${currentPort}/api/slots`);
    logger.info(`👉 Upload API:     http://localhost:${currentPort}/api/upload`);
    logger.info(`🍃 MongoDB URI:  ${config.MONGODB_URI}`);
    logger.info(`=======================================================`);
  });
};

server.on("error", (err: NodeJS.ErrnoException) => {
  if (err.code === "EADDRINUSE") {
    const nextPort = currentPort + 1;
    logger.warn(`⚠️ Port ${currentPort} is already in use (on macOS this is often AirPlay Receiver).`);
    logger.warn(`🔄 Automatically switching to port ${nextPort}...`);
    currentPort = nextPort;
    server.listen(currentPort, "0.0.0.0");
  } else {
    logger.error("HTTP server error:", err);
    process.exit(1);
  }
});

const startServer = async (): Promise<void> => {
  // Connect to MongoDB
  await connectDatabase();

  startListening();
};

// Graceful Shutdown Handler
const gracefulShutdown = async (signal: string) => {
  logger.warn(`Received ${signal}. Starting graceful shutdown...`);

  try {
    await disconnectDatabase();
  } catch (err) {
    logger.error("Error disconnecting database during shutdown:", err);
  }

  if (server.listening) {
    server.close((err) => {
      if (err) {
        logger.error("Error during HTTP server closure:", err);
        process.exit(1);
      }

      logger.info("HTTP server closed successfully. Exiting process.");
      process.exit(0);
    });
  } else {
    process.exit(0);
  }

  // Force shutdown after timeout if pending connections don't drain
  setTimeout(() => {
    logger.error("Graceful shutdown timed out. Forcing termination.");
    process.exit(1);
  }, 10000).unref();
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

process.on("uncaughtException", (err: Error) => {
  logger.error("Uncaught Exception thrown:", err);
  gracefulShutdown("uncaughtException");
});

process.on("unhandledRejection", (reason: unknown) => {
  logger.error("Unhandled Rejection:", reason);
  gracefulShutdown("unhandledRejection");
});

startServer();
