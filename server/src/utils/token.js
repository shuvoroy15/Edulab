
import { randomBytes, createHash } from "node:crypto";

export function generateSecureToken() {
  return randomBytes(32).toString("hex");
}

export function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}
