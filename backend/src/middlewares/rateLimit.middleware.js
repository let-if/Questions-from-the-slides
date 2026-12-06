import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

const make = (limit, windowMs, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });

export const apiLimiter = make(300, 15 * 60 * 1000, "Too many requests, please try again later");

// stricter on login/register to slow down password guessing
export const authLimiter = make(
  env.nodeEnv === "production" ? 20 : 200,
  15 * 60 * 1000,
  "Too many attempts, please try again in a few minutes"
);