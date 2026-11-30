
import bcrypt from "bcryptjs";
import prisma from "../config/database.js";
import jwt from "jsonwebtoken";

import {
  generateSecureToken,
  hashToken,
  createClientActionUrl,
} from "../utils/token.js";
import { authCookieOptions } from "../utils/auth-cookie.js";

import {
  removeProfilePhotoFile,
} from "../middleware/upload.middleware.js";

import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "../services/email.service.js";

// ======================================
// STUDENT REGISTRATION
// ======================================

export async function registerStudent(req, res, next) {
  const uploadedPhotoPath = req.file
    ? `/uploads/profile-photos/${req.file.filename}`
    : null;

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
      await removeProfilePhotoFile(uploadedPhotoPath);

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
        await removeProfilePhotoFile(uploadedPhotoPath);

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
    const verificationUrl = createClientActionUrl(
      "/verify-email",
      verificationToken
    );

    // Create user and verification token in one transaction.
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          fullName: fullName.trim(),
          email: normalizedEmail,
          passwordHash,
          profilePhoto: uploadedPhotoPath,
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
          profilePhoto: true,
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

    // Send real verification email through Brevo.
    try {
      await sendVerificationEmail({
        to: user.email,
        name: user.fullName,
        verificationUrl,
      });
    } catch (emailError) {
      console.error(
        "EDULAB verification email delivery failed:",
        emailError.message
      );

      return res.status(503).json({
        success: false,
        accountCreated: true,
        message:
          "Your account was created, but we could not send the verification email. Please try resending the verification email.",
      });
    }

    return res.status(201).json({
      success: true,
      message:
        "Registration successful. A verification email has been sent to your email address. Please check your inbox.",
      user,
    });
  } catch (error) {
    await removeProfilePhotoFile(uploadedPhotoPath);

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
      const tokenUpdate =
        await tx.emailVerificationToken.updateMany({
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
      message:
        "Email verified successfully. Your account is now active.",
    });
  } catch (error) {
    if (error.message === "VERIFICATION_TOKEN_ALREADY_USED") {
      return res.status(400).json({
        success: false,
        message:
          "This verification token is invalid or has already been used.",
      });
    }

    next(error);
  }
}

// ======================================
// RESEND EMAIL VERIFICATION
// ======================================

export async function resendVerificationEmail(req, res, next) {
  try {
    const email = req.body.email.trim().toLowerCase();

    const genericMessage =
      "If your account requires verification, a verification email will be sent.";

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        fullName: true,
        isVerified: true,
      },
    });

    if (!user || user.isVerified) {
      return res.status(200).json({
        success: true,
        message: genericMessage,
      });
    }

    const verificationToken = generateSecureToken();
    const tokenHash = hashToken(verificationToken);

    const expiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    );
    const verificationUrl = createClientActionUrl(
      "/verify-email",
      verificationToken
    );

    await prisma.$transaction(async (tx) => {
      // Invalidate previous unused verification tokens.
      await tx.emailVerificationToken.deleteMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
      });

      await tx.emailVerificationToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });
    });

    try {
      await sendVerificationEmail({
        to: user.email,
        name: user.fullName,
        verificationUrl,
      });
    } catch (emailError) {
      console.error(
        "EDULAB resend verification email failed:",
        emailError.message
      );

      return res.status(503).json({
        success: false,
        message:
          "Unable to send verification email. Please try again later.",
      });
    }

    return res.status(200).json({
      success: true,
      message: genericMessage,
    });
  } catch (error) {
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
        algorithm: "HS256",
        expiresIn: "1d",
      }
    );

    res.cookie("edulab_token", token, {
      ...authCookieOptions(),
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        profilePhoto: user.profilePhoto,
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
    const normalizedEmail = req.body.email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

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

    const expiresAt = new Date(
      Date.now() + 60 * 60 * 1000
    );
    const resetUrl = createClientActionUrl(
      "/reset-password",
      resetToken
    );

    await prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.updateMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
        data: {
          usedAt: new Date(),
        },
      });

      await tx.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });
    });

    try {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.fullName,
        resetUrl,
      });
    } catch (emailError) {
      console.error(
        "EDULAB password reset email delivery failed:",
        emailError.message
      );

      await prisma.passwordResetToken.updateMany({
        where: {
          tokenHash,
          usedAt: null,
        },
        data: {
          usedAt: new Date(),
        },
      });

      return res.status(503).json({
        success: false,
        message:
          "Unable to send password reset email. Please try again later.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "If an account exists with this email, password reset instructions will be sent.",
    });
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
        message:
          "This password reset token has already been used.",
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
      const tokenUpdate =
        await tx.passwordResetToken.updateMany({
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

      await tx.passwordResetToken.updateMany({
        where: {
          userId: resetRecord.userId,
          id: {
            not: resetRecord.id,
          },
          usedAt: null,
        },
        data: {
          usedAt: new Date(),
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
        message:
          "This password reset token is invalid or has already been used.",
      });
    }

    next(error);
  }
}

// ======================================
// UPDATE PROFILE PHOTO
// ======================================

export async function updateProfilePhoto(req, res, next) {
  const uploadedPhotoPath = req.file
    ? `/uploads/profile-photos/${req.file.filename}`
    : null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile photo.",
      });
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: req.user.id,
      },
      data: {
        profilePhoto: uploadedPhotoPath,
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
      },
    });

    await removeProfilePhotoFile(req.user.profilePhoto);

    return res.status(200).json({
      success: true,
      message: "Profile photo updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    await removeProfilePhotoFile(uploadedPhotoPath);
    next(error);
  }
}
