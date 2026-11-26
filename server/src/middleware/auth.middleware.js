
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

    // Verify JWT token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Find current user in database
    const user = await prisma.user.findUnique({
      where: {
        id: decoded.userId,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        studentId: true,
        semester: true,
        role: true,
        isVerified: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive || !user.isVerified) {
      return res.status(401).json({
        success: false,
        message: "Your account is unavailable. Please login again.",
      });
    }

    // Attach user information to request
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
