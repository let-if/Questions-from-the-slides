import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";
import fs from "fs";
export const notFound = (req, res, next) =>
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));

export const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || "Server error";
if (req.file?.path) fs.unlink(req.file.path, () => {});
  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON body";
  }
  if (err.code === "P2002") {
    status = 409;
    message = "A record with this value already exists";
  }

  if (status >= 500) {
    console.error(err);
    if (env.nodeEnv === "production") message = "Something went wrong";
  }

  res.status(status).json({
    success: false,
    message,
    ...(err.errors ? { errors: err.errors } : {}),
  });
};