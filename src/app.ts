import express, { Express, Request, Response } from "express";
import cors from "cors";
import config from "./config/env.config.js";
import { requestLogger } from "./middlewares/requestLogger.middleware.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import { notFoundHandler } from "./middlewares/notFound.middleware.js";
import apiRouter from "./routes/api.router.js";

export const createApp = (): Express => {
  const app: Express = express();

  // Basic Security & Body Parsing Middlewares
  app.use(
    cors({
      origin: config.CORS_ORIGIN,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Request Logging Middleware
  app.use(requestLogger);

  // Root Welcome & Meta Route
  app.get("/", (_req: Request, res: Response) => {
    res.json({
      service: "Vaishnavi Beauty Backend API",
      status: "online",
      version: "1.0.0",
      documentation: "/api/health",
      endpoints: {
        health: "/api/health",
        admin: "/api/admin (protected by JWT token)",
        user: "/api/user",
        categories: "/api/categories",
        services: "/api/services",
        bookings: "/api/bookings",
        slots: "/api/slots",
        upload: "/api/upload",
      },
    });
  });

  // Mount Centralized API Routes (both /api and /api/v1 for seamless versioning)
  app.use("/api/v1", apiRouter);
  app.use("/api", apiRouter);

  // 404 Not Found Middleware
  app.use(notFoundHandler);

  // Centralized Error Handling Middleware
  app.use(errorHandler);

  return app;
};

export const app = createApp();
export default app;
