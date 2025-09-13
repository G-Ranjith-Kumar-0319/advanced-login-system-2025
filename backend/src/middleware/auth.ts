import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { cache } from "../config/redis";
import { logger } from "../utils/logger";

export interface AuthRequest extends Request {
  user?: any;
}

// Verify JWT token
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    // Get token from header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      res.status(401).json({
        success: false,
        error: {
          code: "NO_TOKEN",
          message: "Access denied. No token provided.",
        },
      });
      return;
    }

    // Check if token is blacklisted
    const isBlacklisted = await cache.get(`blacklist:${token}`);
    if (isBlacklisted) {
      res.status(401).json({
        success: false,
        error: {
          code: "TOKEN_BLACKLISTED",
          message: "Token has been revoked.",
        },
      });
      return;
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    // Check if user exists and is active
    const user = await User.findById(decoded.id).select(
      "-password -refreshTokens"
    );
    if (!user) {
      res.status(401).json({
        success: false,
        error: {
          code: "USER_NOT_FOUND",
          message: "User not found.",
        },
      });
      return;
    }

    if (!user.isActive) {
      res.status(401).json({
        success: false,
        error: {
          code: "USER_INACTIVE",
          message: "Account is deactivated.",
        },
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    logger.error("Authentication error:", error);

    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        success: false,
        error: {
          code: "INVALID_TOKEN",
          message: "Invalid token.",
        },
      });
      return;
    }

    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        error: {
          code: "TOKEN_EXPIRED",
          message: "Token has expired.",
        },
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: {
        code: "AUTH_ERROR",
        message: "Authentication failed.",
      },
    });
  }
};

// Check user role
export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Access denied. Please authenticate first.",
        },
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: {
          code: "FORBIDDEN",
          message: "Access denied. Insufficient permissions.",
        },
      });
      return;
    }

    next();
  };
};

// Check if user owns the resource
export const authorizeResource = (resourceUserIdField: string = "userId") => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Access denied. Please authenticate first.",
        },
      });
      return;
    }

    // Super admin can access everything
    if (req.user.role === "super_admin") {
      next();
      return;
    }

    // Admin can access most resources
    if (req.user.role === "admin") {
      next();
      return;
    }

    // Check if user owns the resource
    const resourceUserId =
      req.params[resourceUserIdField] || req.body[resourceUserIdField];
    if (
      resourceUserId &&
      resourceUserId.toString() !== req.user._id.toString()
    ) {
      res.status(403).json({
        success: false,
        error: {
          code: "FORBIDDEN",
          message: "Access denied. You can only access your own resources.",
        },
      });
      return;
    }

    next();
  };
};

// Optional authentication (doesn't fail if no token)
export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      const user = await User.findById(decoded.id).select(
        "-password -refreshTokens"
      );

      if (user && user.isActive) {
        req.user = user;
      }
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

// Rate limiting for sensitive operations
export const sensitiveOperationLimit = (
  maxAttempts: number = 5,
  windowMs: number = 15 * 60 * 1000
) => {
  return async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    if (!req.user) {
      next();
      return;
    }

    const key = `sensitive:${req.user._id}:${req.ip}`;
    const attempts = await cache.get(key);
    const attemptCount = attempts ? parseInt(attempts) : 0;

    if (attemptCount >= maxAttempts) {
      res.status(429).json({
        success: false,
        error: {
          code: "RATE_LIMITED",
          message: "Too many sensitive operations. Please try again later.",
        },
      });
      return;
    }

    // Increment attempt count
    await cache.set(
      key,
      (attemptCount + 1).toString(),
      Math.floor(windowMs / 1000)
    );
    next();
  };
};

// Check if user is verified
export const requireVerification = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Access denied. Please authenticate first.",
      },
    });
    return;
  }

  if (!req.user.isEmailVerified) {
    res.status(403).json({
      success: false,
      error: {
        code: "EMAIL_NOT_VERIFIED",
        message: "Please verify your email address to continue.",
      },
    });
    return;
  }

  next();
};

// Check if user is doctor
export const requireDoctor = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Access denied. Please authenticate first.",
      },
    });
    return;
  }

  if (req.user.role !== "doctor") {
    res.status(403).json({
      success: false,
      error: {
        code: "DOCTOR_REQUIRED",
        message: "This action requires doctor privileges.",
      },
    });
    return;
  }

  next();
};

// Check if user is patient
export const requirePatient = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Access denied. Please authenticate first.",
      },
    });
    return;
  }

  if (req.user.role !== "patient") {
    res.status(403).json({
      success: false,
      error: {
        code: "PATIENT_REQUIRED",
        message: "This action requires patient privileges.",
      },
    });
    return;
  }

  next();
};
