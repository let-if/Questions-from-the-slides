// import "dotenv/config";
// import { defineConfig, env } from "prisma/config";

// export default defineConfig({
//   schema: "prisma/schema.prisma",
//   migrations: { path: "prisma/migrations" },
//   datasource: { url: env("DATABASE_URL") },
// });
import "dotenv/config";
import { defineConfig } from "prisma/config";

// Neon: the Prisma CLI must use the DIRECT (non-pooled) URL; the app uses the pooled DATABASE_URL.
const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL (and DIRECT_URL when using Neon)");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url },
});