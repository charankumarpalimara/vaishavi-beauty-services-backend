import { Router, Request, Response } from "express";
import adminRouter from "./admin.router.js";
import userRouter from "./user.router.js";
import { authRouter } from "../modules/auth/index.js";
import { categoriesRouter } from "../modules/categories/index.js";
import { servicesRouter } from "../modules/services/index.js";
import { bookingsRouter } from "../modules/bookings/index.js";
import { slotsRouter } from "../modules/slots/index.js";
import { uploadRouter } from "../modules/upload/index.js";
import { bannersRouter } from "../modules/banners/index.js";
import config from "../config/env.config.js";

const apiRouter = Router();

// Health Check Endpoint
apiRouter.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "Vaishnavi Beauty Backend API",
    environment: config.NODE_ENV,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// 🔒 ADMIN ROUTES (Protected by Token Validation)
// ==========================================
apiRouter.use("/admin", adminRouter);

// ==========================================
// 👤 USER / CLIENT ROUTES
// ==========================================
apiRouter.use("/user", userRouter);

// ==========================================
// 🔑 AUTHENTICATION ROUTES
// ==========================================
apiRouter.use("/auth", authRouter);

// ==========================================
// 🌐 PUBLIC / BACKWARD-COMPATIBLE CATALOG ROUTES
// ==========================================
apiRouter.use("/categories", categoriesRouter);
apiRouter.use("/services", servicesRouter);
apiRouter.use("/bookings", bookingsRouter);
apiRouter.use("/slots", slotsRouter);
apiRouter.use("/upload", uploadRouter);
apiRouter.use("/banners", bannersRouter);

export default apiRouter;
