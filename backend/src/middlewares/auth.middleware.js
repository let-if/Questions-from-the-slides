import { ApiError } from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/jwt.js";

export const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new ApiError(401, "Authentication required"));
  }
  try {
    const payload = verifyAccessToken(header.split(" ")[1]);
    req.user = { id: payload.sub };
    next();
  } catch {
    next(new ApiError(401, "Invalid or expired token"));
  }
};