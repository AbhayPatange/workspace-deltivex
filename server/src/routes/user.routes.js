import { Router } from "express";
import * as userController from "../controllers/user.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.use(requireAuth);

// Self-service profile endpoint, distinct from admin team management routes.
router.put("/me", asyncHandler(userController.updateMyProfile));

export default router;
