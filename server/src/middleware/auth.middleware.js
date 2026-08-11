import { verifyAuthToken } from "../utils/generateToken.js";
import { env } from "../config/env.js";
import User from "../models/user.model.js";

/**
 * Requires a valid session. Populates req.user with the full user document.
 * This is the single gate every protected route must pass through — the
 * frontend hiding a button is NOT security, this middleware is.
 */
export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[env.cookieName];
    if (!token) {
      return res.status(401).json({ message: "Not authenticated." });
    }

    const decoded = verifyAuthToken(token);
    const user = await User.findById(decoded.sub);

    if (!user) {
      return res.status(401).json({ message: "Account no longer exists." });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: "This account has been deactivated." });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Session expired or invalid. Please log in again." });
  }
}

/** Attaches req.user if a valid session exists, but doesn't block the request. */
export async function attachUserIfPresent(req, _res, next) {
  try {
    const token = req.cookies?.[env.cookieName];
    if (!token) return next();
    const decoded = verifyAuthToken(token);
    const user = await User.findById(decoded.sub);
    if (user?.isActive) req.user = user;
    next();
  } catch {
    next();
  }
}
