import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/auth.routes.js";
import { resolveClientOrigin } from "./config/client-origin.js";

const app = express();
const clientOrigin = resolveClientOrigin(
  process.env.CLIENT_URL,
  process.env.NODE_ENV
);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ======================================
// SECURITY MIDDLEWARE
// ======================================

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(cors({
  origin: clientOrigin,
  credentials: true,
}));

app.use((req, res, next) => {
  if (
    ["POST", "PUT", "PATCH", "DELETE"].includes(req.method) &&
    req.get("origin") &&
    req.get("origin") !== clientOrigin
  ) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
  }

  next();
});

// ======================================
// STATIC PROFILE PHOTO FILES
// ======================================

const uploadsDirectory = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.resolve(__dirname, "../uploads");

app.use(
  "/uploads",
  express.static(uploadsDirectory, {
    index: false,
    dotfiles: "deny",
    maxAge: "7d",
  })
);

// ======================================
// BODY & COOKIE PARSER
// ======================================

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ======================================
// HEALTH CHECK
// ======================================

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    name: "Edulab API",
    message: "Edulab backend is running",
  });
});

// ======================================
// AUTHENTICATION ROUTES
// ======================================

app.use("/api/auth", authRoutes);

// ======================================
// 404 HANDLER
// ======================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// ======================================
// GLOBAL ERROR HANDLER
// ======================================

app.use((err, _req, res, _next) => {
  console.error(err);

  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
});

export default app;