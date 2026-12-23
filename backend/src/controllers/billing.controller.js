import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import * as billingService from "../services/billing.service.js";

export const status = asyncHandler(async (req, res) => {
  sendSuccess(res, await billingService.getBillingStatus(req.user.id));
});

export const submit = asyncHandler(async (req, res) => {
  const result = await billingService.submitPayment(req.user.id, req.body, req.file ?? null);
  sendSuccess(res, result, "Payment accepted", 201);
});
