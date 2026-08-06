import { Router } from "express";
import {
  getAdminStats,
  getDetectionTrends,
  getCategoryBreakdown,
  getRecentSubmissionsAdmin,
  getAllUsers,
  updateUserRole,
  updateUserStatus
} from "../controllers/admin.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validateBody } from "../middleware/validateBody.js";
import { roleUpdateSchema, statusUpdateSchema } from "../schemas/index.js";

const router = Router();

// Protect all admin routes with authenticate + authorize('admin')
router.use(authenticate, authorize("admin"));

router.get("/stats", getAdminStats);
router.get("/trends", getDetectionTrends);
router.get("/categories", getCategoryBreakdown);
router.get("/submissions", getRecentSubmissionsAdmin);
router.get("/users", getAllUsers);
router.patch("/users/:id/role", validateBody(roleUpdateSchema), updateUserRole);
router.patch("/users/:id/status", validateBody(statusUpdateSchema), updateUserStatus);

export default router;
