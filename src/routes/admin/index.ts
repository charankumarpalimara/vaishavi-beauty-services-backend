import { Router } from "express";
import authRoutes from "./auth.routes.js";
import bookingRoutes from "./booking.routes.js";
import serviceRoutes from "./service.routes.js";
import categoryRoutes from "./category.routes.js";
import slotRoutes from "./slot.routes.js";
import bannerRoutes from "./banner.routes.js";
import userRoutes from "./user.routes.js";
import notificationRoutes from "./notification.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import sectionRoutes from "./section.routes.js";

const adminRouter = Router();

adminRouter.use("/auth", authRoutes);
adminRouter.use("/bookings", bookingRoutes);
adminRouter.use("/services", serviceRoutes);
adminRouter.use("/categories", categoryRoutes);
adminRouter.use("/slots", slotRoutes);
adminRouter.use("/banners", bannerRoutes);
adminRouter.use("/users", userRoutes);
adminRouter.use("/notifications", notificationRoutes);
adminRouter.use("/dashboard", dashboardRoutes);
adminRouter.use("/sections", sectionRoutes);

// Direct shortcuts on /api/admin:
// POST /api/admin/login
adminRouter.use("/", authRoutes);

export default adminRouter;
