import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/User";
import { generateTokenPair, verifyRefreshToken } from "../utils/jwt";
import { cache } from "../config/redis";
import { logger } from "../utils/logger";
import { sendEmail } from "../services/emailService";
import {
  CustomError,
  ValidationError,
  ConflictError,
  AuthenticationError,
} from "../middleware/errorHandler";

export interface AuthRequest extends Request {
  user?: any;
}

// Register new user
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      role = "patient",
      dateOfBirth,
      gender,
    } = req.body;

    logger.info("Registration attempt", { email, role });

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new ConflictError("Email already registered");
      }
      if (existingUser.phone === phone) {
        throw new ConflictError("Phone number already registered");
      }
    }

    // Create user
    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      phone,
      role,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      gender,
    });

    logger.info("User created successfully", { userId: user._id, email });

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");
    await cache.set(
      `verification:${verificationToken}`,
      (user._id as any).toString(),
      24 * 60 * 60
    ); // 24 hours

    // Send verification email
    try {
      await sendEmail({
        to: user.email,
        subject: "Verify Your Email - Doctor Appointment CMS",
        template: "emailVerification",
        data: {
          firstName: user.firstName,
          verificationLink: `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`,
        },
      });
      logger.info("Verification email sent", { email: user.email });
    } catch (emailError) {
      logger.error("Failed to send verification email:", emailError);
      // Don't fail registration if email fails
    }

    // Generate tokens
    const tokens = generateTokenPair({
      _id: (user._id as any).toString(),
      email: user.email,
      role: user.role,
    });

    // Store refresh token
    await User.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: tokens.refreshToken },
    });

    logger.info("Registration completed successfully", { userId: user._id });

    res.status(201).json({
      success: true,
      message:
        "User registered successfully. Please check your email to verify your account.",
      data: {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        },
        tokens: {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        },
      },
    });
  } catch (error) {
    logger.error("Registration error:", error);
    throw error;
  }
};

// Login user
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    logger.info("Login attempt", { email });

    // Find user and include password
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      throw new AuthenticationError("Invalid email or password");
    }

    if (!user.isActive) {
      throw new AuthenticationError("Account is deactivated");
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AuthenticationError("Invalid email or password");
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate tokens
    const tokens = generateTokenPair({
      _id: (user._id as any).toString(),
      email: user.email,
      role: user.role,
    });

    // Store refresh token
    await User.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: tokens.refreshToken },
    });

    logger.info("Login successful", { userId: user._id, email });

    res.json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          lastLogin: user.lastLogin,
        },
        tokens: {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        },
      },
    });
  } catch (error) {
    logger.error("Login error:", error);
    throw error;
  }
};

// Logout user
export const logout = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { refreshToken } = req.body;
    const userId = req.user._id;

    logger.info("Logout attempt", { userId });

    if (refreshToken) {
      // Remove specific refresh token
      await User.findByIdAndUpdate(userId, {
        $pull: { refreshTokens: refreshToken },
      });
    } else {
      // Remove all refresh tokens
      await User.findByIdAndUpdate(userId, {
        $set: { refreshTokens: [] },
      });
    }

    logger.info("Logout successful", { userId });

    res.json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    logger.error("Logout error:", error);
    throw error;
  }
};

// Refresh access token
export const refreshToken = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new ValidationError("Refresh token is required");
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Check if user exists and is active
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      throw new AuthenticationError("Invalid refresh token");
    }

    // Check if refresh token is in user's token list
    if (!user.refreshTokens.includes(refreshToken)) {
      throw new AuthenticationError("Invalid refresh token");
    }

    // Generate new access token
    const newAccessToken = generateTokenPair({
      _id: (user._id as any).toString(),
      email: user.email,
      role: user.role,
    }).accessToken;

    logger.info("Token refreshed successfully", { userId: user._id });

    res.json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken: newAccessToken,
      },
    });
  } catch (error) {
    logger.error("Refresh token error:", error);
    throw error;
  }
};

// Forgot password
export const forgotPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email } = req.body;

    logger.info("Forgot password attempt", { email });

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if email exists or not
      res.json({
        success: true,
        message:
          "If an account with that email exists, we have sent a password reset link.",
      });
      return;
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store reset token in cache
    await cache.set(`reset:${resetToken}`, (user._id as any).toString(), 600); // 10 minutes

    // Send reset email
    try {
      await sendEmail({
        to: user.email,
        subject: "Password Reset - Doctor Appointment CMS",
        template: "passwordReset",
        data: {
          firstName: user.firstName,
          resetLink: `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`,
        },
      });
      logger.info("Password reset email sent", { email: user.email });
    } catch (emailError) {
      logger.error("Failed to send reset email:", emailError);
      throw new CustomError("Failed to send reset email", 500);
    }

    res.json({
      success: true,
      message:
        "If an account with that email exists, we have sent a password reset link.",
    });
  } catch (error) {
    logger.error("Forgot password error:", error);
    throw error;
  }
};

// Reset password
export const resetPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { token, newPassword } = req.body;

    // Verify reset token
    const userId = await cache.get(`reset:${token}`);
    if (!userId) {
      throw new ValidationError("Invalid or expired reset token");
    }

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      throw new ValidationError("User not found");
    }

    // Update password
    user.password = newPassword;
    await user.save();

    // Remove reset token
    await cache.del(`reset:${token}`);

    // Remove all refresh tokens
    await User.findByIdAndUpdate(userId, {
      $set: { refreshTokens: [] },
    });

    logger.info("Password reset successful", { userId });

    res.json({
      success: true,
      message:
        "Password reset successful. Please login with your new password.",
    });
  } catch (error) {
    logger.error("Reset password error:", error);
    throw error;
  }
};

// Verify email
export const verifyEmail = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { token } = req.body;

    if (!token) {
      throw new ValidationError("Verification token is required");
    }

    // Verify token
    const userId = await cache.get(`verification:${token}`);
    if (!userId) {
      throw new ValidationError("Invalid or expired verification token");
    }

    // Update user
    const user = await User.findByIdAndUpdate(
      userId,
      { isEmailVerified: true },
      { new: true }
    );

    if (!user) {
      throw new ValidationError("User not found");
    }

    // Remove verification token
    await cache.del(`verification:${token}`);

    logger.info("Email verified successfully", { userId });

    res.json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (error) {
    logger.error("Email verification error:", error);
    throw error;
  }
};

// Resend verification email
export const resendVerification = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new ValidationError("Email is required");
    }

    const user = await User.findOne({ email });
    if (!user) {
      throw new ValidationError("User not found");
    }

    if (user.isEmailVerified) {
      throw new ValidationError("Email already verified");
    }

    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");
    await cache.set(
      `verification:${verificationToken}`,
      (user._id as any).toString(),
      24 * 60 * 60
    );

    // Send verification email
    await sendEmail({
      to: user.email,
      subject: "Verify Your Email - Doctor Appointment CMS",
      template: "emailVerification",
      data: {
        firstName: user.firstName,
        verificationLink: `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`,
      },
    });

    logger.info("Verification email resent", { email: user.email });

    res.json({
      success: true,
      message: "Verification email sent successfully",
    });
  } catch (error) {
    logger.error("Resend verification error:", error);
    throw error;
  }
};

// Change password
export const changePassword = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user._id;

    logger.info("Change password attempt", { userId });

    // Find user with password
    const user = await User.findById(userId).select("+password");
    if (!user) {
      throw new ValidationError("User not found");
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      throw new ValidationError("Current password is incorrect");
    }

    // Update password
    user.password = newPassword;
    await user.save();

    // Remove all refresh tokens
    await User.findByIdAndUpdate(userId, {
      $set: { refreshTokens: [] },
    });

    logger.info("Password changed successfully", { userId });

    res.json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });
  } catch (error) {
    logger.error("Change password error:", error);
    throw error;
  }
};

// Get user profile
export const getProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const user = req.user;

    logger.info("Profile retrieved", { userId: user._id });

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          dateOfBirth: user.dateOfBirth,
          gender: user.gender,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          isPhoneVerified: user.isPhoneVerified,
          profileImage: user.profileImage,
          address: user.address,
          preferences: user.preferences,
          emergencyContact: user.emergencyContact,
          createdAt: user.createdAt,
          lastLogin: user.lastLogin,
        },
      },
    });
  } catch (error) {
    logger.error("Get profile error:", error);
    throw error;
  }
};
