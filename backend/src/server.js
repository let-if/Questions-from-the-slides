
// import "dotenv/config";
// import app from "./app.js";
// import { prisma } from "./config/prisma.js";
// import { recoverDocuments } from "./jobs/processDocument.job.js";
// import { isAiConfigured } from "./config/ai.js";
// import { env } from "./config/env.js";

// const PORT = process.env.PORT || 5000;

// async function start() {
//   try {
//     await prisma.$connect();
//     console.log("✅ Database connected");

//     console.log(
//       isAiConfigured()
//         ? `🤖 AI: ${env.ai.provider} (${env.ai.model}), ${env.ai.dailyLimit} documents/day per user`
//         : "⚠️  AI is not configured (set AI_API_KEY). Documents will stop at PARSED."
//     );

//     await recoverDocuments();

//     app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
//   } catch (err) {
//     console.error("❌ Startup failed:", err);
//     process.exit(1);
//   }
// }

// start();
import "dotenv/config";
import app from "./app.js";
import { prisma } from "./config/prisma.js";
import { env } from "./config/env.js";
import { isAiConfigured } from "./config/ai.js";
import { recoverDocuments } from "./jobs/processDocument.job.js";

async function start() {
  try {
    await prisma.$connect();
    console.log("✅ Database connected");

    console.log(
      isAiConfigured()
        ? `🤖 AI: ${env.ai.provider} (${env.ai.model}), ${env.ai.dailyLimit} documents/day per user`
        : "⚠️  AI is not configured (set AI_API_KEY). Documents will stop at PARSED."
    );

    await recoverDocuments();

    const server = app.listen(env.port, "0.0.0.0", () =>
      console.log(`🚀 Server running on port ${env.port} (${env.nodeEnv})`)
    );

    // graceful shutdown: hosting platforms send SIGTERM on every deploy
    const shutdown = (signal) => {
      console.log(`${signal} received, shutting down...`);
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10000).unref(); // force exit if something hangs
    };
    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (err) {
    console.error("❌ Startup failed:", err);
    process.exit(1);
  }
}

start();