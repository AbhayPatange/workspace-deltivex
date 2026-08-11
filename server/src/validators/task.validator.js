import { body } from "express-validator";
import { TASK_STATUSES, TASK_PRIORITIES } from "../models/task.model.js";

export const createTaskValidator = [
  body("title").trim().notEmpty().withMessage("Task title is required."),
  body("project").notEmpty().withMessage("Task must belong to a project."),
  body("status").optional().isIn(TASK_STATUSES).withMessage("Invalid status."),
  body("priority").optional().isIn(TASK_PRIORITIES).withMessage("Invalid priority."),
  body("dueDate").optional().isISO8601().withMessage("Invalid due date."),
];

export const updateTaskValidator = [
  body("title").optional().trim().notEmpty().withMessage("Task title cannot be empty."),
  body("status").optional().isIn(TASK_STATUSES).withMessage("Invalid status."),
  body("priority").optional().isIn(TASK_PRIORITIES).withMessage("Invalid priority."),
];
