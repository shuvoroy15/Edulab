import assert from "node:assert/strict";
import test from "node:test";
import { detectImageMimeType } from "../src/middleware/upload.middleware.js";
import { createClientActionUrl } from "../src/utils/token.js";
import { authCookieOptions } from "../src/utils/auth-cookie.js";

test("verification and reset links use the configured frontend origin", () => {
  const previousClientUrl = process.env.CLIENT_URL;
  process.env.CLIENT_URL = "https://library.example.edu/";

  try {
    const url = new URL(
      createClientActionUrl("/verify-email", "a token&value")
    );
    const resetUrl = new URL(
      createClientActionUrl("/reset-password", "reset-token")
    );

    assert.equal(url.origin, "https://library.example.edu");
    assert.equal(url.pathname, "/verify-email");
    assert.equal(url.searchParams.get("token"), "a token&value");
    assert.equal(resetUrl.pathname, "/reset-password");
    assert.equal(resetUrl.searchParams.get("token"), "reset-token");
  } finally {
    if (previousClientUrl === undefined) {
      delete process.env.CLIENT_URL;
    } else {
      process.env.CLIENT_URL = previousClientUrl;
    }
  }
});

test("production action links require an explicit frontend URL", () => {
  const previousClientUrl = process.env.CLIENT_URL;
  const previousNodeEnv = process.env.NODE_ENV;
  delete process.env.CLIENT_URL;
  process.env.NODE_ENV = "production";

  try {
    assert.throws(
      () => createClientActionUrl("/reset-password", "token"),
      /CLIENT_URL is not configured/
    );
  } finally {
    if (previousClientUrl === undefined) {
      delete process.env.CLIENT_URL;
    } else {
      process.env.CLIENT_URL = previousClientUrl;
    }

    if (previousNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = previousNodeEnv;
    }
  }
});

test("photo uploads must match supported image file signatures", () => {
  const png = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);
  const webp = Buffer.from("RIFF1234WEBP", "ascii");

  assert.equal(
    detectImageMimeType(Buffer.from([0xff, 0xd8, 0xff])),
    "image/jpeg"
  );
  assert.equal(detectImageMimeType(png), "image/png");
  assert.equal(detectImageMimeType(webp), "image/webp");
  assert.equal(detectImageMimeType(Buffer.from("not an image")), null);
});

test("production auth cookies use secure cross-site settings", () => {
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";

  try {
    assert.deepEqual(authCookieOptions(), {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
    });
  } finally {
    if (previousNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = previousNodeEnv;
    }
  }
});
