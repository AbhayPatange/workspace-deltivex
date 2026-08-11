import { Router } from "express";
import * as taskController from "../controllers/task.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { createTaskValidator, updateTaskValidator } from "../validators/task.validator.js";
import { PERMISSIONS } from "../utils/permissions.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.use(requireAuth);

router.get("/", requirePermission(PERMISSIONS.TASKS_VIEW), asyncHandler(taskController.listTasks));
router.get("/:id", requirePermission(PERMISSIONS.TASKS_VIEW), asyncHandler(taskController.getTask));
router.post("/", requirePermission(PERMISSIONS.TASKS_CREATE), createTaskValidator, validate, asyncHandler(taskController.createTask));
router.put("/:id", updateTaskValidator, validate, asyncHandler(taskController.updateTask)); // fine-grained check inside controller
router.post("/:id/comments", asyncHandler(taskController.addComment));
router.delete("/:id", requirePermission(PERMISSIONS.TASKS_DELETE), asyncHandler(taskController.deleteTask));

export default router;
