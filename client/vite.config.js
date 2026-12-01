import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const apiUrl = process.env.VITE_API_URL || env.VITE_API_URL;

  if (mode === "production") {
    if (!apiUrl) {
      throw new Error("VITE_API_URL must be configured for production builds.");
    }

    let parsedApiUrl;

    try {
      parsedApiUrl = new URL(apiUrl);
    } catch {
      throw new Error("VITE_API_URL must be an absolute HTTPS URL in production.");
    }

    if (
      parsedApiUrl.protocol !== "https:" ||
      !parsedApiUrl.pathname.replace(/\/+$/, "").endsWith("/api")
    ) {
      throw new Error("VITE_API_URL must use HTTPS and end in /api in production.");
    }
  }

  return {
    plugins: [react()],
    server: { port: 5173 },
  };
});
