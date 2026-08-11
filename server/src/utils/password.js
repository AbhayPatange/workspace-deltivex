import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export async function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

/** Basic strength check used by validators (min 8 chars, letter + number). */
export function isStrongPassword(plain) {
  return typeof plain === "string" && /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(plain);
}
