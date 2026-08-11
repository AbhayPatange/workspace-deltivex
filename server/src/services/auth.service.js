import { env } from "../config/env.js";
import { AppError } from "../middleware/error.middleware.js";

/** Enforces the configurable company email domain restriction (Section 7 of the spec). */
export function assertAllowedEmailDomain(email) {
  if (!env.allowedEmailDomains.length) return; // no restriction configured
  const domain = String(email).split("@")[1]?.toLowerCase();
  if (!domain || !env.allowedEmailDomains.includes(domain)) {
    throw new AppError(
      `Email must belong to an approved domain (${env.allowedEmailDomains.join(", ")}).`,
      400
    );
  }
}
