import express, { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import config from "./config/env.config.js";
import { connectDatabase } from "./config/database.js";
import { requestLogger } from "./middlewares/requestLogger.middleware.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import { notFoundHandler } from "./middlewares/notFound.middleware.js";
import apiRouter from "./routes/api.router.js";

export const createApp = (): Express => {
  const app: Express = express();

  // 1. Ensure DB connection for serverless platforms (e.g. Vercel)
  app.use(async (_req: Request, _res: Response, next: NextFunction) => {
    try {
      await connectDatabase();
    } catch {
      // In-memory fallback handles requests if DB connection is in progress
    }
    next();
  });

  // 2. Universal CORS & Preflight Header Setter (Runs FIRST on every single request)
  app.use((req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    if (origin) {
      res.setHeader("Access-Control-Allow-Origin", origin);
    } else {
      res.setHeader("Access-Control-Allow-Origin", "*");
    }
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, PATCH, DELETE, OPTIONS, HEAD"
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Origin, X-Requested-With, Content-Type, Accept, Authorization, X-CSRF-Token, Accept-Version"
    );
    res.setHeader("Access-Control-Max-Age", "86400");

    // Immediate 204 response for any preflight OPTIONS request
    if (req.method === "OPTIONS") {
      return res.status(204).end();
    }
    next();
  });

  // 3. Express CORS Middleware Configuration
  app.use(
    cors({
      origin: (origin, callback) => {
        // Reflect origin so credentials (cookies/Authorization) work everywhere
        callback(null, origin || true);
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
      allowedHeaders: [
        "Origin",
        "X-Requested-With",
        "Content-Type",
        "Accept",
        "Authorization",
        "X-CSRF-Token",
        "Accept-Version",
      ],
      exposedHeaders: ["Authorization"],
      optionsSuccessStatus: 204,
    })
  );

  // 4. Explicit Preflight Route Catch-all
  app.options("*", (_req: Request, res: Response) => {
    return res.status(204).end();
  });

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
