import { Router } from "express";
import * as projectController from "../controllers/project.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { createProjectValidator, updateProjectValidator } from "../validators/project.validator.js";
import { PERMISSIONS } from "../utils/permissions.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.use(requireAuth);

router.get("/", requirePermission(PERMISSIONS.PROJECTS_VIEW), asyncHandler(projectController.listProjects));
router.get("/:id", requirePermission(PERMISSIONS.PROJECTS_VIEW), asyncHandler(projectController.getProject));
router.post(
  "/",
  requirePermission(PERMISSIONS.PROJECTS_CREATE),
  createProjectValidator,
  validate,
  asyncHandler(projectController.createProject)
);
router.put("/:id", updateProjectValidator, validate, asyncHandler(projectController.updateProject)); // fine-grained check inside controller (owner OR projects.edit)
router.delete("/:id", requirePermission(PERMISSIONS.PROJECTS_DELETE), asyncHandler(projectController.deleteProject));

export default router;
