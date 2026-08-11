import { validationResult } from "express-validator";

/** Run after any express-validator chain to reject with a 400 on the first error. */
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  }
  next();
}
