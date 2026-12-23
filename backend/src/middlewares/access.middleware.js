import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { getAccess } from "../services/billing.service.js";

// runs BEFORE the file is received, so a locked user never uploads anything
export const requireUploadAccess = asyncHandler(async (req, res, next) => {
  const access = await getAccess(req.user.id);
  if (access.canUpload) return next();

  if (access.blocked) {
    const why = access.blockReason ? `: ${access.blockReason}` : "";
    throw new ApiError(402, `Your account is blocked${why}. Subscribe with a valid payment to continue.`, [{ code: "BLOCKED" }]);
  }
  throw new ApiError(402, "Your free upload is used. Subscribe to upload more documents.", [
    { code: "SUBSCRIPTION_REQUIRED" },
  ]);
});

export const requireAdmin = asyncHandler(async (req, res, next) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: { isAdmin: true } });
  if (!user?.isAdmin) throw new ApiError(403, "Admin access required");
  next();
});
