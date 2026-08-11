import User from "../models/user.model.js";
import { hashPassword, comparePassword, isStrongPassword } from "../utils/password.js";
import {
  generateAuthToken,
  setAuthCookie,
  clearAuthCookie,
  generateResetToken,
  hashResetToken,
} from "../utils/generateToken.js";
import { getEffectivePermissions } from "../utils/permissions.js";
import { AppError } from "../middleware/error.middleware.js";
import { logActivity } from "../services/activity.service.js";
import { sendEmail, passwordResetEmail } from "../services/email.service.js";
import { env } from "../config/env.js";

function serializeUser(user) {
  return {
    ...user.toSafeJSON(),
    permissions: getEffectivePermissions(user),
  };
}

// POST /auth/login
export async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  // Deliberately vague error to avoid leaking which emails exist.
  if (!user) throw new AppError("Invalid email or password.", 401);

  if (!user.isActive) {
    throw new AppError("This account has been deactivated. Contact an administrator.", 403);
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) throw new AppError("Invalid email or password.", 401);

  user.lastLoginAt = new Date();
  await user.save();

  const token = generateAuthToken(user._id);
  setAuthCookie(res, token);

  await logActivity({
    userId: user._id,
    action: "auth.login",
    resource: "User",
    resourceId: user._id,
  });

  res.json({ user: serializeUser(user) });
}

// POST /auth/logout
export async function logout(req, res) {
  clearAuthCookie(res);
  if (req.user) {
    await logActivity({
      userId: req.user._id,
      action: "auth.logout",
      resource: "User",
      resourceId: req.user._id,
    });
  }
  res.json({ message: "Logged out." });
}

// GET /auth/me
export async function getMe(req, res) {
  res.json({ user: serializeUser(req.user) });
}

// POST /auth/forgot-password
export async function forgotPassword(req, res) {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  // Always return 200 regardless of whether the account exists, to avoid
  // leaking which emails are registered.
  if (user && user.isActive) {
    const { rawToken, hashedToken } = generateResetToken();
    user.passwordResetTokenHash = hashedToken;
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    const resetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
    const { subject, html } = passwordResetEmail(resetUrl, user.name);
    await sendEmail({ to: user.email, subject, html });
  }

  res.json({ message: "If that email exists, a reset link has been sent." });
}

// POST /auth/reset-password
export async function resetPassword(req, res) {
  const { token, password } = req.body;

  if (!isStrongPassword(password)) {
    throw new AppError("Password must be at least 8 characters and include a letter and a number.", 400);
  }

  const hashedToken = hashResetToken(token);
  const user = await User.findOne({
    passwordResetTokenHash: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  }).select("+passwordResetTokenHash +passwordResetExpires");

  if (!user) throw new AppError("This reset link is invalid or has expired.", 400);

  user.passwordHash = await hashPassword(password);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  await logActivity({ userId: user._id, action: "auth.password_reset", resource: "User", resourceId: user._id });

  res.json({ message: "Password updated. You can now log in." });
}

// POST /auth/change-password (authenticated)
export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;

  if (!isStrongPassword(newPassword)) {
    throw new AppError("New password must be at least 8 characters and include a letter and a number.", 400);
  }

  const user = await User.findById(req.user._id).select("+passwordHash");
  const valid = await comparePassword(currentPassword, user.passwordHash);
  if (!valid) throw new AppError("Current password is incorrect.", 401);

  user.passwordHash = await hashPassword(newPassword);
  await user.save();

  await logActivity({ userId: user._id, action: "auth.password_changed", resource: "User", resourceId: user._id });

  res.json({ message: "Password changed successfully." });
}
