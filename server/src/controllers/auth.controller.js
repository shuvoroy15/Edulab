
import bcrypt from "bcryptjs";
import prisma from "../config/database.js";
import jwt from "jsonwebtoken";

import {
  generateSecureToken,
  hashToken,
} from "../utils/token.js";

// ======================================
// STUDENT REGISTRATION
// ======================================

export async function registerStudent(req, res, next) {
  try {
    const {
      fullName,
      email,
      password,
      studentId,
      semester,
      phone,
    } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    if (studentId) {
      const existingStudent = await prisma.user.findUnique({
        where: { studentId: studentId.trim() },
      });

      if (existingStudent) {
        return res.status(409).json({
          success: false,
          message: "This Student ID is already registered.",
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const verificationToken = generateSecureToken();
    const tokenHash = hashToken(verificationToken);

    const expiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    );

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          fullName: fullName.trim(),
          email: normalizedEmail,
          passwordHash,
          studentId: studentId?.trim() || null,
          semester: semester?.trim() || null,
          phone: phone?.trim() || null,
          role: "STUDENT",
          isVerified: false,
          isActive: true,
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          studentId: true,
          semester: true,
          role: true,
          isVerified: true,
          createdAt: true,
        },
      });

      await tx.emailVerificationToken.create({
        data: {
          userId: newUser.id,
          tokenHash,
          expiresAt,
        },
      });

      return newUser;
    });

    const response = {
      success: true,
      message:
        "Registration successful. Please verify your email address.",
      user,
    };

    if (process.env.NODE_ENV !== "production") {
      response.developmentVerificationToken = verificationToken;
    }

    return res.status(201).json(response);
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Email or Student ID is already registered.",
      });
    }

    next(error);
  }
}

// ======================================
// VERIFY STUDENT EMAIL
// ======================================

export async function verifyStudentEmail(req, res, next) {
  try {
    const { token } = req.body;

    const tokenHash = hashToken(token);

    const verificationRecord =
      await prisma.emailVerificationToken.findUnique({
        where: { tokenHash },
        include: {
          user: true,
        },
      });

    if (!verificationRecord) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification token.",
      });
    }

    if (verificationRecord.usedAt) {
      return res.status(400).json({
        success: false,
        message: "This verification token has already been used.",
      });
    }

    if (verificationRecord.expiresAt <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Verification token has expired.",
      });
    }

    if (verificationRecord.user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "This email address is already verified.",
      });
    }

    await prisma.$transaction(async (tx) => {
      const tokenUpdate = await tx.emailVerificationToken.updateMany({
        where: {
          id: verificationRecord.id,
          usedAt: null,
          expiresAt: {
            gt: new Date(),
          },
        },
        data: {
          usedAt: new Date(),
        },
      });

      if (tokenUpdate.count !== 1) {
        throw new Error("VERIFICATION_TOKEN_ALREADY_USED");
      }

      await tx.user.update({
        where: {
          id: verificationRecord.userId,
        },
        data: {
          isVerified: true,
        },
      });
    });

    return res.status(200).json({
      success: true,
      message: "Email verified successfully. Your account is now active.",
    });
  } catch (error) {
    if (error.message === "VERIFICATION_TOKEN_ALREADY_USED") {
      return res.status(400).json({
        success: false,
        message: "This verification token is invalid or has already been used.",
      });
    }

    next(error);
  }
}

// ======================================
// STUDENT LOGIN
// ======================================

export async function loginStudent(req, res, next) {
  try {
    const { email, password } = req.body;

    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been disabled.",
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.cookie("edulab_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        studentId: user.studentId,
        semester: user.semester,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ======================================
// FORGOT PASSWORD
// ======================================

export async function forgotPassword(req, res, next) {
  try {
    // Email delivery is not configured yet.
    // Keep this feature disabled in production until SMTP is ready.
    if (process.env.NODE_ENV === "production") {
      return res.status(503).json({
        success: false,
        message: "Password reset service is temporarily unavailable.",
      });
    }

    const normalizedEmail = req.body.email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    // Use a generic response to avoid revealing registered emails.
    if (!user) {
      return res.status(200).json({
        success: true,
        message:
          "If an account exists with this email, password reset instructions will be provided.",
      });
    }

    if (!user.isActive || !user.isVerified) {
      return res.status(200).json({
        success: true,
        message:
          "If an account exists with this email, password reset instructions will be provided.",
      });
    }

    const resetToken = generateSecureToken();
    const tokenHash = hashToken(resetToken);

    // Reset token expires after 1 hour.
    const expiresAt = new Date(
      Date.now() + 60 * 60 * 1000
    );

    await prisma.$transaction(async (tx) => {
      // Invalidate previous unused reset tokens.
      await tx.passwordResetToken.updateMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
        data: {
          usedAt: new Date(),
        },
      });

      // Save only the hashed token.
      await tx.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });
    });

    const response = {
      success: true,
      message:
        "If an account exists with this email, password reset instructions will be provided.",
    };

    // Development-only token for local testing.
    if (process.env.NODE_ENV !== "production") {
      response.developmentResetToken = resetToken;
    }

    return res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

// ======================================
// RESET PASSWORD
// ======================================

export async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;

    const tokenHash = hashToken(token);

    const resetRecord =
      await prisma.passwordResetToken.findUnique({
        where: {
          tokenHash,
        },
        include: {
          user: true,
        },
      });

    if (!resetRecord) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token.",
      });
    }

    if (resetRecord.usedAt) {
      return res.status(400).json({
        success: false,
        message: "This password reset token has already been used.",
      });
    }

    if (resetRecord.expiresAt <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Password reset token has expired.",
      });
    }

    if (!resetRecord.user.isActive || !resetRecord.user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "This account cannot reset its password.",
      });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    await prisma.$transaction(async (tx) => {
      // Claim the token only if it is still unused and valid.
      const tokenUpdate = await tx.passwordResetToken.updateMany({
        where: {
          id: resetRecord.id,
          usedAt: null,
          expiresAt: {
            gt: new Date(),
          },
        },
        data: {
          usedAt: new Date(),
        },
      });

      if (tokenUpdate.count !== 1) {
        throw new Error("PASSWORD_RESET_TOKEN_ALREADY_USED");
      }

      await tx.user.update({
        where: {
          id: resetRecord.userId,
        },
        data: {
          passwordHash: newPasswordHash,
        },
      });
    });

    return res.status(200).json({
      success: true,
      message:
        "Password has been reset successfully. Please login with your new password.",
    });
  } catch (error) {
    if (error.message === "PASSWORD_RESET_TOKEN_ALREADY_USED") {
      return res.status(400).json({
        success: false,
        message: "This password reset token is invalid or has already been used.",
      });
    }

    next(error);
  }
}
