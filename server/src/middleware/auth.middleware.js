import jwt from "jsonwebtoken";
import prisma from "../config/database.js";

// ======================================
// AUTHENTICATION MIDDLEWARE
// ======================================

export async function authenticateUser(req, res, next) {
  try {
    const token =
      req.cookies?.edulab_token ||
      req.headers.authorization?.replace(/^Bearer\s+/i, "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login first.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

    const storedUser = await prisma.user.findUnique({
      where: {
        id: decoded.userId,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        profilePhoto: true,
        phone: true,
        studentId: true,
        semester: true,
        role: true,
        isVerified: true,
        isActive: true,
        tokenVersion: true,
      },
    });
    const { tokenVersion, ...user } = storedUser || {};

    if (
      !user ||
      !user.isActive ||
      !user.isVerified ||
      decoded.tokenVersion !== tokenVersion
    ) {
      return res.status(401).json({
        success: false,
        message: "Your account is unavailable. Please login again.",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token.",
      });
    }

    next(error);
  }
}

// ======================================
// ROLE-BASED AUTHORIZATION
// ======================================

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    next();
  };
}