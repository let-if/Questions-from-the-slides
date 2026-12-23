import "dotenv/config";

const required = ["DATABASE_URL", "JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing required env variable: ${key}`);
}

const nodeEnv = process.env.NODE_ENV || "development";
const isProduction = nodeEnv === "production";

// refuse to start in production with weak or example secrets
if (isProduction) {
  for (const key of ["JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"]) {
    const value = process.env[key];
    if (value.length < 32 || /change_me/i.test(value)) {
      throw new Error(`${key} must be a random string of at least 32 characters in production`);
    }
  }
  if (process.env.JWT_ACCESS_SECRET === process.env.JWT_REFRESH_SECRET) {
    throw new Error("JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different");
  }
}

const aiProvider = (process.env.AI_PROVIDER || "gemini").toLowerCase();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  isProduction,
  // number of reverse proxies in front of the app (hosting platforms use 1)
  trustProxy: Number(process.env.TRUST_PROXY ?? (isProduction ? 1 : 0)),
  // escape hatch to test production mode locally without HTTPS
  allowHttp: process.env.ALLOW_HTTP === "true",
  // browser origins allowed in production (the mobile app does not need this; the admin panel does)
  corsOrigins: (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
  },
  ai: {
    provider: aiProvider,
    apiKey: process.env.AI_API_KEY || "",
    model:
      process.env.AI_MODEL || (aiProvider === "claude" ? "claude-haiku-5-5" : "gemini-3.5-flash-lite"),
    dailyLimit: Number(process.env.AI_DAILY_LIMIT) || 5,
    // subscribers get a much higher daily limit (it still protects the AI budget)
    dailyLimitPro: Number(process.env.AI_DAILY_LIMIT_PRO) || 30,
    minIntervalMs: Number(process.env.AI_MIN_INTERVAL_MS) || 0,
    quotaTzOffsetHours: Number(process.env.QUOTA_TZ_OFFSET_HOURS ?? 3),
    maxOutputTokens: Number(process.env.AI_MAX_OUTPUT_TOKENS) || 8192,
  },
  billing: {
    freeUploads: Number(process.env.FREE_UPLOADS ?? 1),
    priceMonthly: Number(process.env.PRICE_MONTHLY) || 300,
    priceYearly: Number(process.env.PRICE_YEARLY) || 2400,
    maxScreenshotBytes: Number(process.env.MAX_SCREENSHOT_BYTES) || 1_500_000,
    // where subscribers send the money (kept in the environment, not in the repository)
    accountName: process.env.PAY_ACCOUNT_NAME || "",
    cbeAccount: process.env.PAY_CBE_ACCOUNT || "",
    telebirrNumber: process.env.PAY_TELEBIRR_NUMBER || "",
  },
};
