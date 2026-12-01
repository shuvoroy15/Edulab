import assert from "node:assert/strict";
import { once } from "node:events";
import jwt from "jsonwebtoken";
import test, { after, before } from "node:test";
import app from "../src/app.js";
import prisma from "../src/config/database.js";
import { removeProfilePhotoFile } from "../src/middleware/upload.middleware.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }
});

test("health and unauthenticated auth endpoints respond safely", async () => {
  const health = await fetch(`${baseUrl}/api/health`);
  assert.equal(health.status, 200);
  assert.equal((await health.json()).success, true);

  const currentUser = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(currentUser.status, 401);

  const profileUpdate = await fetch(`${baseUrl}/api/auth/profile`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Origin: new URL(
        process.env.CLIENT_URL || "http://localhost:5173"
      ).origin,
    },
    body: JSON.stringify({ fullName: "Unauthenticated Update" }),
  });
  assert.equal(profileUpdate.status, 401);

  const invalidVerification = await fetch(
    `${baseUrl}/api/auth/verify-email`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: new URL(
          process.env.CLIENT_URL || "http://localhost:5173"
        ).origin,
      },
      body: JSON.stringify({}),
    }
  );
  assert.equal(invalidVerification.status, 400);

  const invalidRegistration = await fetch(
    `${baseUrl}/api/auth/register`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: new URL(
          process.env.CLIENT_URL || "http://localhost:5173"
        ).origin,
      },
      body: JSON.stringify({
        fullName: "",
        email: "not-an-email",
        password: "short",
      }),
    }
  );
  assert.equal(invalidRegistration.status, 400);
});

test("state-changing requests reject untrusted browser origins", async () => {
  const response = await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: {
      Origin: "https://attacker.example",
    },
  });

  assert.equal(response.status, 403);

  const allowedOrigin = new URL(
    process.env.CLIENT_URL || "http://localhost:5173"
  ).origin;
  const logout = await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: {
      Origin: allowedOrigin,
    },
  });

  assert.equal(logout.status, 200);
  assert.match(logout.headers.get("set-cookie"), /edulab_token=;/);
});

test("authenticated students can upload and retrieve profile photos", async () => {
  const previousSecret = process.env.JWT_SECRET;
  const originalFindUnique = prisma.user.findUnique;
  const originalUpdate = prisma.user.update;
  const secret = "profile-photo-test-secret";
  const user = {
    id: 52,
    fullName: "Photo Test Student",
    email: "photo@example.test",
    profilePhoto: null,
    phone: null,
    studentId: "PHOTO-52",
    semester: null,
    role: "STUDENT",
    isVerified: true,
    isActive: true,
    tokenVersion: 0,
  };
  let uploadedPhotoPath;

  process.env.JWT_SECRET = secret;
  prisma.user.findUnique = async () => user;
  prisma.user.update = async ({ data }) => {
    uploadedPhotoPath = data.profilePhoto;
    return { ...user, ...data };
  };

  try {
    const token = jwt.sign(
      { userId: user.id, role: user.role, tokenVersion: 0 },
      secret,
      { algorithm: "HS256", expiresIn: "1m" }
    );
    const imageBytes = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/Jk8AAAAASUVORK5CYII=",
      "base64"
    );
    const form = new FormData();
    form.append(
      "profilePhoto",
      new Blob([imageBytes], { type: "image/png" }),
      "profile.png"
    );

    const upload = await fetch(`${baseUrl}/api/auth/profile/photo`, {
      method: "PATCH",
      headers: {
        Origin: new URL(
          process.env.CLIENT_URL || "http://localhost:5173"
        ).origin,
        Cookie: `edulab_token=${token}`,
      },
      body: form,
    });

    assert.equal(upload.status, 200);
    const response = await upload.json();
    uploadedPhotoPath = response.user.profilePhoto;
    assert.match(uploadedPhotoPath, /^\/uploads\/profile-photos\/.+\.png$/);

    const photo = await fetch(`${baseUrl}${uploadedPhotoPath}`);
    assert.equal(photo.status, 200);
    assert.match(photo.headers.get("content-type"), /image\/png/);
  } finally {
    if (uploadedPhotoPath) {
      await removeProfilePhotoFile(uploadedPhotoPath);
    }
    prisma.user.findUnique = originalFindUnique;
    prisma.user.update = originalUpdate;
    if (previousSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousSecret;
    }
  }
});
