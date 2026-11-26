
import "dotenv/config";
import app from "./app.js";
import prisma from "./config/database.js";

const port = Number(process.env.PORT || 5000);

let server;

async function startServer() {
  try {
    // Connect to MySQL database
    await prisma.$connect();

    console.log("Edulab database connected successfully");

    // Start Express server
    server = app.listen(port, () => {
      console.log(`Edulab API listening on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Failed to start Edulab server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down Edulab server...`);

  if (server) {
    server.close(async () => {
      await prisma.$disconnect();
      console.log("Database disconnected successfully");
      process.exit(0);
    });
  } else {
    await prisma.$disconnect();
    process.exit(0);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
