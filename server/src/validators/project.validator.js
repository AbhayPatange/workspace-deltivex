import { body } from "express-validator";
import { PROJECT_STATUSES, PROJECT_PRIORITIES } from "../models/project.model.js";

export const createProjectValidator = [
  body("name").trim().notEmpty().withMessage("Project name is required."),
  body("status").optional().isIn(PROJECT_STATUSES).withMessage("Invalid status."),
  body("priority").optional().isIn(PROJECT_PRIORITIES).withMessage("Invalid priority."),
  body("deadline").optional().isISO8601().withMessage("Invalid deadline date."),
];

export const updateProjectValidator = [
  body("name").optional().trim().notEmpty().withMessage("Project name cannot be empty."),
  body("status").optional().isIn(PROJECT_STATUSES).withMessage("Invalid status."),
  body("priority").optional().isIn(PROJECT_PRIORITIES).withMessage("Invalid priority."),
  body("progress").optional().isInt({ min: 0, max: 100 }).withMessage("Progress must be 0-100."),
];
