
import { Router } from "express";

import {
  body,
  validationResult,
} from "express-validator";

import {
  registerStudent,
  verifyStudentEmail,
  resendVerificationEmail,
  loginStudent,
  forgotPassword,
  resetPassword,
  updateProfilePhoto,
} from "../controllers/auth.controller.js";

import {
  authenticateUser,
} from "../middleware/auth.middleware.js";
import { authCookieOptions } from "../utils/auth-cookie.js";

import {
  uploadProfilePhoto,
  removeProfilePhotoFile,
} from "../middleware/upload.middleware.js";

const router = Router();

// ======================================
// REGISTRATION VALIDATION
// ======================================

const registrationValidation = [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required.")
    .isLength({ max: 150 })
    .withMessage("Full name cannot exceed 150 characters."),

  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),

  body("password")
    .isString()
    .bail()
    .isLength({ min: 8, max: 72 })
    .bail()
    .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
    .withMessage("Password must be 8-72 characters and at most 72 bytes."),

  body("studentId")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 80 })
    .withMessage("Student ID cannot exceed 80 characters."),

  body("semester")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 40 })
    .withMessage("Semester cannot exceed 40 characters."),

  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 30 })
    .withMessage("Phone cannot exceed 30 characters."),
];

// ======================================
// EMAIL VERIFICATION VALIDATION
// ======================================

const verificationValidation = [
  body("token")
    .isString()
    .notEmpty()
    .withMessage("Verification token is required.")
    .isLength({ min: 64, max: 64 })
    .withMessage("Invalid verification token."),
];

// ======================================
// RESEND VERIFICATION VALIDATION
// ======================================

const resendVerificationValidation = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),
];

// ======================================
// LOGIN VALIDATION
// ======================================

const loginValidation = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),

  body("password")
    .isString()
    .bail()
    .notEmpty()
    .withMessage("Password is required.")
    .bail()
    .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
    .withMessage("Password cannot exceed 72 bytes."),
];

// ======================================
// FORGOT PASSWORD VALIDATION
// ======================================

const forgotPasswordValidation = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address.")
    .normalizeEmail(),
];

// ======================================
// RESET PASSWORD VALIDATION
// ======================================

const resetPasswordValidation = [
  body("token")
    .isString()
    .notEmpty()
    .withMessage("Password reset token is required.")
    .isLength({ min: 64, max: 64 })
    .withMessage("Invalid password reset token."),

  body("newPassword")
    .isString()
    .bail()
    .isLength({ min: 8, max: 72 })
    .bail()
    .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
    .withMessage("Password must be 8-72 characters and at most 72 bytes."),
];

// ======================================
// VALIDATION MIDDLEWARE
// ======================================

async function validateRequest(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    if (req.file) {
      await removeProfilePhotoFile(
        `/uploads/profile-photos/${req.file.filename}`
      );
    }

    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
}

// ======================================
// AUTH ROUTES
// ======================================

// Student Registration
router.post(
  "/register",
  uploadProfilePhoto,
  registrationValidation,
  validateRequest,
  registerStudent
);

// Email Verification
router.post(
  "/verify-email",
  verificationValidation,
  validateRequest,
  verifyStudentEmail
);

// Resend Verification Email
router.post(
  "/resend-verification",
  resendVerificationValidation,
  validateRequest,
  resendVerificationEmail
);

// Student Login
router.post(
  "/login",
  loginValidation,
  validateRequest,
  loginStudent
);

// Current User / Session Check
router.get(
  "/me",
  authenticateUser,
  (req, res) => {
    return res.status(200).json({
      success: true,
      authenticated: true,
      message: "User session is valid.",
      user: req.user,
    });
  }
);

// Update Profile Photo
router.patch(
  "/profile/photo",
  authenticateUser,
  uploadProfilePhoto,
  updateProfilePhoto
);

// Student Logout
router.post(
  "/logout",
  (req, res) => {
    res.clearCookie("edulab_token", authCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Logout successful.",
    });
  }
);

// Forgot Password
router.post(
  "/forgot-password",
  forgotPasswordValidation,
  validateRequest,
  forgotPassword
);

// Reset Password
router.post(
  "/reset-password",
  resetPasswordValidation,
  validateRequest,
  resetPassword
);

export default router;
