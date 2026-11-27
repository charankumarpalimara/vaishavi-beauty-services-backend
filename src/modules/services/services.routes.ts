import { Router } from "express";
import { servicesController } from "./services.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { validateCreateService, validateUpdateService, validateUpdateServicePrice } from "./services.dto.js";
import { authenticateToken, requireAdmin } from "../../middlewares/auth.middleware.js";
import { multerMemoryUpload, uploadBinaryToCloudinary } from "../../middlewares/uploadMiddleware.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const servicesRouter = Router();

// ============================================================================
// 🔒 ADMIN ROUTES (Prefixed with /admin - Requires JWT Token & Admin Role)
// (IMPORTANT: Defined BEFORE /:id so Express does not treat "admin" as an ID parameter)
// ============================================================================

// GET /api/services/admin - Admin view of services WITH full catalog & price stats
servicesRouter.get(
  "/admin",
  authenticateToken,
  requireAdmin,
  asyncWrapper(servicesController.getAdminServices)
);

// GET /api/services/admin/stats - Admin standalone stats endpoint
servicesRouter.get(
  "/admin/stats",
  authenticateToken,
  requireAdmin,
  asyncWrapper(servicesController.getAdminStats)
);

// POST /api/services/admin - Admin creates new service
servicesRouter.post(
  "/admin",
  authenticateToken,
  requireAdmin,
  multerMemoryUpload.single("image"),
  uploadBinaryToCloudinary("vaishnavi-beauty/services"),
  validate(validateCreateService, "body"),
  asyncWrapper(servicesController.createService)
);

// PATCH /api/services/admin/:id - Admin updates entire service
servicesRouter.patch(
  "/admin/:id",
  authenticateToken,
  requireAdmin,
  multerMemoryUpload.single("image"),
  uploadBinaryToCloudinary("vaishnavi-beauty/services"),
  validate(validateUpdateService, "body"),
  asyncWrapper(servicesController.updateService)
);

// PATCH /api/services/admin/:id/price - Admin updates service price only
servicesRouter.patch(
  "/admin/:id/price",
  authenticateToken,
  requireAdmin,
  validate(validateUpdateServicePrice, "body"),
  asyncWrapper(servicesController.updatePrice)
);

// DELETE /api/services/admin/:id - Admin deletes service
servicesRouter.delete(
  "/admin/:id",
  authenticateToken,
  requireAdmin,
  asyncWrapper(servicesController.deleteService)
);

// ============================================================================
// 👤 USER / PUBLIC ROUTES (Browse services with category details & filters)
// (NO stats returned here - strictly customer browsing catalog)
// ============================================================================

// GET /api/services - Customer list of services (paginated, no stats)
servicesRouter.get("/", asyncWrapper(servicesController.getAllServices));

// GET /api/services/:id - Customer single service details
servicesRouter.get("/:id", asyncWrapper(servicesController.getServiceById));

export default servicesRouter;
