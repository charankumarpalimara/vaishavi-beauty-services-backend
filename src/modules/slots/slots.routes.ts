import { Router } from "express";
import { slotsController } from "./slots.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { validateUpdateSlotSettings, validateToggleDateBlock } from "./slots.dto.js";
import { authenticateToken, requireAdmin } from "../../middlewares/auth.middleware.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const slotsRouter = Router();

// ============================================================================
// 🔒 ADMIN ROUTES (Prefixed with /admin - Requires JWT Token & Admin Role)
// (Placed before dynamic parameter matching)
// ============================================================================

// GET /api/slots/admin - Admin view of slot & weekly schedule settings
slotsRouter.get(
  "/admin",
  authenticateToken,
  requireAdmin,
  asyncWrapper(slotsController.getSettings)
);

// PATCH /api/slots/admin - Admin updates slot settings & weekly schedules
slotsRouter.patch(
  "/admin",
  authenticateToken,
  requireAdmin,
  validate(validateUpdateSlotSettings, "body"),
  asyncWrapper(slotsController.updateSettings)
);

// POST /api/slots/admin/block-date - Admin quick toggle block/unblock date
slotsRouter.post(
  "/admin/block-date",
  authenticateToken,
  requireAdmin,
  validate(validateToggleDateBlock, "body"),
  asyncWrapper(slotsController.toggleBlockDate)
);

// ============================================================================
// 👤 USER / CLIENT PUBLIC ROUTES
// ============================================================================

// GET /api/slots - General store slot controls & radius settings
slotsRouter.get("/", asyncWrapper(slotsController.getSettings));

// 🌟 GET /api/slots/availability?date=YYYY-MM-DD
// Main user endpoint to check available & booked appointment slots for any date
slotsRouter.get("/availability", asyncWrapper(slotsController.getAvailability));

// PATCH /api/slots - Backward compatible settings update (Token protected)
slotsRouter.patch(
  "/",
  authenticateToken,
  requireAdmin,
  validate(validateUpdateSlotSettings, "body"),
  asyncWrapper(slotsController.updateSettings)
);

export default slotsRouter;
