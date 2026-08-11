import { Router } from "express";
import { listActivity } from "../controllers/activity.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/role.middleware.js";
import { PERMISSIONS } from "../utils/permissions.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/", requireAuth, requirePermission(PERMISSIONS.ACTIVITY_VIEW), asyncHandler(listActivity));

export default router;
