import { body } from "express-validator";

export const loginValidator = [
  body("email").isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required."),
];

export const forgotPasswordValidator = [
  body("email").isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
];

export const resetPasswordValidator = [
  body("token").notEmpty().withMessage("Reset token is required."),
  body("password")
    .matches(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/)
    .withMessage("Password must be at least 8 characters and include a letter and a number."),
];

export const changePasswordValidator = [
  body("currentPassword").notEmpty().withMessage("Current password is required."),
  body("newPassword")
    .matches(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/)
    .withMessage("New password must be at least 8 characters and include a letter and a number."),
];

export const createUserValidator = [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("email").isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
  body("role").notEmpty().withMessage("Role is required."),
];
