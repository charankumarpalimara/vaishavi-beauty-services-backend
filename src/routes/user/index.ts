import { Router } from "express";
import authRoutes from "./auth.routes.js";
import profileRoutes from "./profile.routes.js";
import bookingRoutes from "./booking.routes.js";
import categoryRoutes from "./category.routes.js";
import serviceRoutes from "./service.routes.js";
import slotRoutes from "./slot.routes.js";
import bannerRoutes from "./banner.routes.js";
import homeRoutes from "./home.routes.js";

const userRouter = Router();

userRouter.use("/auth", authRoutes);
userRouter.use("/profile", profileRoutes);
userRouter.use("/bookings", bookingRoutes);
userRouter.use("/categories", categoryRoutes);
userRouter.use("/services", serviceRoutes);
userRouter.use("/slots", slotRoutes);
userRouter.use("/banners", bannerRoutes);
userRouter.use("/home", homeRoutes);

// Direct root shortcuts for /api/user:
// POST /api/user/login, POST /api/user/register
userRouter.use("/", authRoutes);

export default userRouter;
