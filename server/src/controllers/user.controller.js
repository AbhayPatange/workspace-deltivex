import crypto from "node:crypto";
import User from "../models/user.model.js";
import { hashPassword } from "../utils/password.js";
import { getEffectivePermissions, ROLES } from "../utils/permissions.js";
import { AppError } from "../middleware/error.middleware.js";
import { logActivity } from "../services/activity.service.js";
import { assertAllowedEmailDomain } from "../services/auth.service.js";

function serializeUser(user) {
  return { ...user.toSafeJSON(), permissions: getEffectivePermissions(user) };
}

// GET /team
export async function listUsers(_req, res) {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ users: users.map(serializeUser) });
}

// GET /team/:id
export async function getUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("User not found.", 404);
  res.json({ user: serializeUser(user) });
}

// POST /team  (admin/founder creates an account - no public signup)
export async function createUser(req, res) {
  const { name, email, role, department, jobTitle, phone } = req.body;

  assertAllowedEmailDomain(email);

  if (!Object.values(ROLES).includes(role)) {
    throw new AppError("Invalid role.", 400);
  }

  // Founders can only be created by other founders.
  if (role === ROLES.FOUNDER && req.user.role !== ROLES.FOUNDER) {
    throw new AppError("Only a founder can create another founder account.", 403);
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new AppError("A user with this email already exists.", 409);

  // Generate a temporary password; in production this would be emailed
  // to the user as part of an invite flow (see email.service.js).
  const tempPassword = crypto.randomBytes(9).toString("base64url");
  const passwordHash = await hashPassword(tempPassword);

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
    department,
    jobTitle,
    phone,
    createdBy: req.user._id,
  });

  await logActivity({
    userId: req.user._id,
    action: "user.created",
    resource: "User",
    resourceId: user._id,
    metadata: { email: user.email, role: user.role },
  });

  res.status(201).json({
    user: serializeUser(user),
    // Returned once so the admin can share it out-of-band. Never logged or stored in plaintext.
    tempPassword,
  });
}

// PUT /team/:id
export async function updateUser(req, res) {
  const target = await User.findById(req.params.id);
  if (!target) throw new AppError("User not found.", 404);

  const { name, role, department, jobTitle, phone, avatar, permissions } = req.body;

  if (role && role !== target.role) {
    if (!Object.values(ROLES).includes(role)) throw new AppError("Invalid role.", 400);
    if ((role === ROLES.FOUNDER || target.role === ROLES.FOUNDER) && req.user.role !== ROLES.FOUNDER) {
      throw new AppError("Only a founder can assign or change the founder role.", 403);
    }
    target.role = role;
  }

  if (name !== undefined) target.name = name;
  if (department !== undefined) target.department = department;
  if (jobTitle !== undefined) target.jobTitle = jobTitle;
  if (phone !== undefined) target.phone = phone;
  if (avatar !== undefined) target.avatar = avatar;

  // Only founders/admins with team.manage can set explicit permission overrides.
  if (permissions !== undefined) target.permissions = permissions;

  await target.save();

  await logActivity({
    userId: req.user._id,
    action: "user.updated",
    resource: "User",
    resourceId: target._id,
  });

  res.json({ user: serializeUser(target) });
}

// PATCH /team/:id/status  (activate/deactivate)
export async function setUserActive(req, res) {
  const target = await User.findById(req.params.id);
  if (!target) throw new AppError("User not found.", 404);

  if (String(target._id) === String(req.user._id)) {
    throw new AppError("You cannot deactivate your own account.", 400);
  }
  if (target.role === ROLES.FOUNDER && req.user.role !== ROLES.FOUNDER) {
    throw new AppError("Only a founder can deactivate a founder account.", 403);
  }

  target.isActive = Boolean(req.body.isActive);
  await target.save();

  await logActivity({
    userId: req.user._id,
    action: target.isActive ? "user.activated" : "user.deactivated",
    resource: "User",
    resourceId: target._id,
  });

  res.json({ user: serializeUser(target) });
}

// DELETE /team/:id
export async function deleteUser(req, res) {
  const target = await User.findById(req.params.id);
  if (!target) throw new AppError("User not found.", 404);

  if (String(target._id) === String(req.user._id)) {
    throw new AppError("You cannot remove your own account.", 400);
  }
  if (target.role === ROLES.FOUNDER && req.user.role !== ROLES.FOUNDER) {
    throw new AppError("Only a founder can remove a founder account.", 403);
  }

  await target.deleteOne();

  await logActivity({
    userId: req.user._id,
    action: "user.removed",
    resource: "User",
    resourceId: target._id,
  });

  res.json({ message: "User removed." });
}

// PUT /users/me  (self profile update)
export async function updateMyProfile(req, res) {
  const { name, phone, avatar, jobTitle, department } = req.body;
  const user = await User.findById(req.user._id);

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (avatar !== undefined) user.avatar = avatar;
  if (jobTitle !== undefined) user.jobTitle = jobTitle;
  if (department !== undefined) user.department = department;

  await user.save();
  res.json({ user: serializeUser(user) });
}
