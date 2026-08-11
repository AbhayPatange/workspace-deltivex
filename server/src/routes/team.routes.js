import { Router } from "express";
import * as userController from "../controllers/user.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { createUserValidator } from "../validators/auth.validator.js";
import { PERMISSIONS } from "../utils/permissions.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.use(requireAuth);

router.get("/", requirePermission(PERMISSIONS.TEAM_VIEW), asyncHandler(userController.listUsers));
router.get("/:id", requirePermission(PERMISSIONS.TEAM_VIEW), asyncHandler(userController.getUser));
router.post("/", requirePermission(PERMISSIONS.TEAM_MANAGE), createUserValidator, validate, asyncHandler(userController.createUser));
router.put("/:id", requirePermission(PERMISSIONS.TEAM_MANAGE), asyncHandler(userController.updateUser));
router.patch("/:id/status", requirePermission(PERMISSIONS.TEAM_MANAGE), asyncHandler(userController.setUserActive));
router.delete("/:id", requirePermission(PERMISSIONS.TEAM_MANAGE), asyncHandler(userController.deleteUser));

export default router;
