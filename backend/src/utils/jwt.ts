import jwt from "jsonwebtoken";
import { logger } from "./logger";

export interface TokenPayload {
  id: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  id: string;
  tokenVersion: number;
  iat?: number;
  exp?: number;
}

// Generate access token
export const generateAccessToken = (
  payload: Omit<TokenPayload, "iat" | "exp">
): string => {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is not defined");
    }

    const expiresIn = process.env.JWT_EXPIRE || "7d";

    return jwt.sign(payload, secret, {
      expiresIn: expiresIn,
      issuer: "doctor-appointment-cms",
      audience: "doctor-appointment-cms-users",
    } as jwt.SignOptions);
  } catch (error) {
    logger.error("Error generating access token:", error);
    throw new Error("Failed to generate access token");
  }
};

// Generate refresh token
export const generateRefreshToken = (
  payload: Omit<RefreshTokenPayload, "iat" | "exp">
): string => {
  try {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) {
      throw new Error("JWT_REFRESH_SECRET is not defined");
    }

    const expiresIn = process.env.JWT_REFRESH_EXPIRE || "30d";

    return jwt.sign(payload, secret, {
      expiresIn: expiresIn,
      issuer: "doctor-appointment-cms",
      audience: "doctor-appointment-cms-users",
    } as jwt.SignOptions);
  } catch (error) {
    logger.error("Error generating refresh token:", error);
    throw new Error("Failed to generate refresh token");
  }
};

// Verify access token
export const verifyAccessToken = (token: string): TokenPayload => {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is not defined");
    }

    const decoded = jwt.verify(token, secret, {
      issuer: "doctor-appointment-cms",
      audience: "doctor-appointment-cms-users",
    }) as TokenPayload;

    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error("Token has expired");
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new Error("Invalid token");
    } else {
      logger.error("Error verifying access token:", error);
      throw new Error("Failed to verify access token");
    }
  }
};

// Verify refresh token
export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  try {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) {
      throw new Error("JWT_REFRESH_SECRET is not defined");
    }

    const decoded = jwt.verify(token, secret, {
      issuer: "doctor-appointment-cms",
      audience: "doctor-appointment-cms-users",
    }) as RefreshTokenPayload;

    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error("Refresh token has expired");
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new Error("Invalid refresh token");
    } else {
      logger.error("Error verifying refresh token:", error);
      throw new Error("Failed to verify refresh token");
    }
  }
};

// Generate token pair
export const generateTokenPair = (user: {
  _id: string;
  email: string;
  role: string;
}) => {
  const accessToken = generateAccessToken({
    id: user._id,
    email: user.email,
    role: user.role,
  });

  const refreshToken = generateRefreshToken({
    id: user._id,
    tokenVersion: 1,
  });

  return {
    accessToken,
    refreshToken,
  };
};

// Decode token without verification (for debugging)
export const decodeToken = (token: string): any => {
  try {
    return jwt.decode(token);
  } catch (error) {
    logger.error("Error decoding token:", error);
    return null;
  }
};

// Check if token is expired
export const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = jwt.decode(token) as any;
    if (!decoded || !decoded.exp) {
      return true;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  } catch (error) {
    logger.error("Error checking token expiration:", error);
    return true;
  }
};

// Get token expiration time
export const getTokenExpiration = (token: string): Date | null => {
  try {
    const decoded = jwt.decode(token) as any;
    if (!decoded || !decoded.exp) {
      return null;
    }

    return new Date(decoded.exp * 1000);
  } catch (error) {
    logger.error("Error getting token expiration:", error);
    return null;
  }
};
