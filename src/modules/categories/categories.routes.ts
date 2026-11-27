import { Router } from "express";
import { categoriesController } from "./categories.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { validateCreateCategory, validateUpdateCategory } from "./categories.dto.js";
import { authenticateToken, requireAdmin } from "../../middlewares/auth.middleware.js";
import { multerMemoryUpload, uploadBinaryToCloudinary } from "../../middlewares/uploadMiddleware.js";
import { asyncWrapper } from "../../utils/asyncWrapper.js";

const categoriesRouter = Router();

// ============================================================================
// 👤 USER / PUBLIC ROUTES (Normal routes - no prefix needed, public read-only)
// ============================================================================

// GET /api/categories - List all active categories
categoriesRouter.get("/", asyncWrapper(categoriesController.getAllCategories));

// GET /api/categories/:id - Get single category details
categoriesRouter.get("/:id", asyncWrapper(categoriesController.getCategoryById));

// ============================================================================
// 🔒 ADMIN ROUTES (Prefixed with /admin - Requires JWT Token & Admin Role)
// ============================================================================

// GET /api/categories/admin - Admin view of all categories (including internal data)
categoriesRouter.get(
  "/admin",
  authenticateToken,
  requireAdmin,
  asyncWrapper(categoriesController.getAllCategories)
);

// GET /api/categories/admin/:id - Admin single category lookup
categoriesRouter.get(
  "/admin/:id",
  authenticateToken,
  requireAdmin,
  asyncWrapper(categoriesController.getCategoryById)
);

// POST /api/categories/admin - Admin creates new category
categoriesRouter.post(
  "/admin",
  authenticateToken,
  requireAdmin,
  multerMemoryUpload.single("image"),
  uploadBinaryToCloudinary("vaishnavi-beauty/categories"),
  validate(validateCreateCategory, "body"),
  asyncWrapper(categoriesController.createCategory)
);

// PATCH /api/categories/admin/:id - Admin updates category
categoriesRouter.patch(
  "/admin/:id",
  authenticateToken,
  requireAdmin,
  multerMemoryUpload.single("image"),
  uploadBinaryToCloudinary("vaishnavi-beauty/categories"),
  validate(validateUpdateCategory, "body"),
  asyncWrapper(categoriesController.updateCategory)
);

// DELETE /api/categories/admin/:id - Admin deletes category
categoriesRouter.delete(
  "/admin/:id",
  authenticateToken,
  requireAdmin,
  asyncWrapper(categoriesController.deleteCategory)
);

export default categoriesRouter;
