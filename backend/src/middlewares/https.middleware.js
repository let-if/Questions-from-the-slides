import { env } from "../config/env.js";

// In production every request must arrive over HTTPS (the hosting proxy
// terminates TLS and sets X-Forwarded-Proto). The health check is exempt
// because hosting platforms probe it over plain HTTP.
export function requireHttps(req, res, next) {
  if (!env.isProduction || env.allowHttp || req.secure || req.path === "/api/v1/health") {
    return next();
  }
  res.status(426).json({ success: false, message: "HTTPS is required" });
}