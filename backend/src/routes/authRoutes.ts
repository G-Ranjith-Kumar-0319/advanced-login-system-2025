import express from "express";
import { body } from "express-validator";
import {
  register,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  changePassword,
  getProfile,
} from "../controllers/authController";
import { authenticate, requireVerification } from "../middleware/auth";
import { validateRequest } from "../middleware/validateRequest";
import { asyncHandler } from "../middleware/errorHandler";

const router = express.Router();

// Validation rules
const registerValidation = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
  body("firstName")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("First name must be between 2 and 50 characters"),
  body("lastName")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Last name must be between 2 and 50 characters"),
  body("phone")
    .matches(/^\+?[\d\s\-\(\)]+$/)
    .withMessage("Please provide a valid phone number"),
  body("role")
    .optional()
    .isIn(["patient", "doctor", "admin"])
    .withMessage("Invalid role"),
  body("dateOfBirth")
    .optional()
    .isISO8601()
    .withMessage("Please provide a valid date of birth"),
  body("gender")
    .optional()
    .isIn(["male", "female", "other"])
    .withMessage("Invalid gender"),
];

const loginValidation = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
];

const forgotPasswordValidation = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email"),
];

const resetPasswordValidation = [
  body("token").notEmpty().withMessage("Reset token is required"),
  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
];

const changePasswordValidation = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
];

const verifyEmailValidation = [
  body("token").notEmpty().withMessage("Verification token is required"),
];

const resendVerificationValidation = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email"),
];

// Routes
router.post(
  "/register",
  registerValidation,
  validateRequest,
  asyncHandler(register)
);

router.post("/login", loginValidation, validateRequest, asyncHandler(login));

router.post("/logout", authenticate, asyncHandler(logout));

router.post("/refresh", asyncHandler(refreshToken));

router.post(
  "/forgot-password",
  forgotPasswordValidation,
  validateRequest,
  asyncHandler(forgotPassword)
);

router.post(
  "/reset-password",
  resetPasswordValidation,
  validateRequest,
  asyncHandler(resetPassword)
);

router.post(
  "/verify-email",
  verifyEmailValidation,
  validateRequest,
  asyncHandler(verifyEmail)
);

router.post(
  "/resend-verification",
  resendVerificationValidation,
  validateRequest,
  asyncHandler(resendVerification)
);

router.post(
  "/change-password",
  authenticate,
  changePasswordValidation,
  validateRequest,
  asyncHandler(changePassword)
);

router.get("/profile", authenticate, asyncHandler(getProfile));

export default router;
