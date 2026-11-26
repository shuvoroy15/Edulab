
import "dotenv/config";
import prisma from "../config/database.js";
import {
  generateSecureToken,
  hashToken,
} from "../utils/token.js";

const email = process.argv[2]?.trim().toLowerCase();

async function createVerificationToken() {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("This script is only for development.");
    }

    if (!email) {
      throw new Error("Please provide an email address.");
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        isVerified: true,
      },
    });

    if (!user) {
      throw new Error("No registered account found with this email.");
    }

    if (user.isVerified) {
      throw new Error("This email is already verified.");
    }

    const token = generateSecureToken();
    const tokenHash = hashToken(token);

    const expiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    );

    await prisma.$transaction(async (tx) => {
      await tx.emailVerificationToken.updateMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
        data: {
          usedAt: new Date(),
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

    console.log("\nNew verification token created!");
    console.log("Email:", user.email);
    console.log("Token:", token);
    console.log("Expires:", expiresAt);
  } catch (error) {
    console.error("\nError:", error.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

createVerificationToken();
