import { can, canAny } from "../utils/permissions.js";

/**
 * Requires req.user (set by requireAuth) to hold ALL listed permissions.
 * Usage: router.post("/projects", requireAuth, requirePermission(PERMISSIONS.PROJECTS_CREATE), handler)
 */
export function requirePermission(...permissions) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated." });
    }
    const allowed = permissions.every((p) => can(req.user, p));
    if (!allowed) {
      return res.status(403).json({ message: "You don't have permission to do that." });
    }
    next();
  };
}

/** Requires req.user to hold at least ONE of the listed permissions. */
export function requireAnyPermission(...permissions) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated." });
    }
    if (!canAny(req.user, permissions)) {
      return res.status(403).json({ message: "You don't have permission to do that." });
    }
    next();
  };
}

/** Requires req.user to hold one of the given roles. Prefer requirePermission where possible. */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated." });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You don't have permission to do that." });
    }
    next();
  };
}
