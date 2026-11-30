
import { randomBytes, createHash } from "node:crypto";

export function generateSecureToken() {
  return randomBytes(32).toString("hex");
}

export function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export function createClientActionUrl(path, token) {
  const configuredUrl =
    process.env.CLIENT_URL ||
    (process.env.NODE_ENV === "production"
      ? ""
      : "http://localhost:5173");

  if (!configuredUrl) {
    throw new Error("CLIENT_URL is not configured.");
  }

  let url;

  try {
    url = new URL(path, configuredUrl);
  } catch {
    throw new Error("CLIENT_URL must be a valid absolute URL.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("CLIENT_URL must use HTTP or HTTPS.");
  }

  url.searchParams.set("token", token);
  return url.toString();
}
