import assert from "node:assert/strict";
import { once } from "node:events";
import test, { after, before } from "node:test";
import app from "../src/app.js";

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
