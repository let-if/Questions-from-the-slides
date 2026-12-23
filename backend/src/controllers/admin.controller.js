import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import * as adminService from "../services/admin.service.js";

export const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, name: true, email: true },
  });
  sendSuccess(res, user);
});

export const stats = asyncHandler(async (req, res) => {
  sendSuccess(res, await adminService.getStats());
});

export const payments = asyncHandler(async (req, res) => {
  sendSuccess(res, await adminService.listPayments(req.query));
});

export const screenshot = asyncHandler(async (req, res) => {
  const shot = await adminService.getScreenshot(req.params.id);
  res.set({ "Content-Type": shot.mimeType, "Cache-Control": "private, max-age=300" });
  res.send(shot.data);
});

export const review = asyncHandler(async (req, res) => {
  await adminService.markReviewed(req.params.id);
  sendSuccess(res, null, "Marked as checked");
});

export const users = asyncHandler(async (req, res) => {
  sendSuccess(res, await adminService.listUsers(req.query));
});

export const block = asyncHandler(async (req, res) => {
  await adminService.blockUser(req.user.id, req.params.id, req.body.reason);
  sendSuccess(res, null, "User blocked");
});

export const unblock = asyncHandler(async (req, res) => {
  await adminService.unblockUser(req.params.id);
  sendSuccess(res, null, "User unblocked");
});
