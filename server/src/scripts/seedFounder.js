/**
 * Creates the first founder account so someone can actually log in.
 * There is intentionally no public registration page (per spec) — the
 * very first account has to be created out-of-band, either via this
 * script or directly against the database.
 *
 * Usage:
 *   node src/scripts/seedFounder.js "Abhay" abhay@deltivex.com "SomeStrongPass1"
 */
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/user.model.js";
import { hashPassword, isStrongPassword } from "../utils/password.js";
import { ROLES } from "../utils/permissions.js";
import { logger } from "../utils/logger.js";

async function main() {
  const [name, email, password] = process.argv.slice(2);

  if (!name || !email || !password) {
    logger.error('Usage: node src/scripts/seedFounder.js "Full Name" email@deltivex.com "Password123"');
    process.exit(1);
  }

  if (!isStrongPassword(password)) {
    logger.error("Password must be at least 8 characters and include a letter and a number.");
    process.exit(1);
  }

  await connectDB();

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    logger.warn(`A user with email ${email} already exists. Nothing to do.`);
    await mongoose.disconnect();
    return;
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: ROLES.FOUNDER,
    isActive: true,
  });

  logger.info(`Founder account created: ${user.email} (id: ${user._id})`);
  await mongoose.disconnect();
}

main().catch((err) => {
  logger.error(err);
  process.exit(1);
});
