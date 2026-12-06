import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.js";

// const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
// Neon pauses idle databases and its pooler closes idle connections, so keep the pool small,
// drop idle connections early, and give a sleeping database time to wake up.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 20_000,
});

export const prisma = new PrismaClient({ adapter });