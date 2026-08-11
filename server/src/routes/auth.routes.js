import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { authLimiter } from "../middleware/rateLimit.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  changePasswordValidator,
} from "../validators/auth.validator.js";

const router = Router();

router.post("/login", authLimiter, loginValidator, validate, asyncHandler(authController.login));
router.post("/logout", requireAuth, asyncHandler(authController.logout));
router.get("/me", requireAuth, asyncHandler(authController.getMe));
router.post("/forgot-password", authLimiter, forgotPasswordValidator, validate, asyncHandler(authController.forgotPassword));
router.post("/reset-password", authLimiter, resetPasswordValidator, validate, asyncHandler(authController.resetPassword));
router.post("/change-password", requireAuth, changePasswordValidator, validate, asyncHandler(authController.changePassword));

export default router;
