import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import * as progressService from "../services/progress.service.js";

export const get = asyncHandler(async (req, res) => {
  const data = await progressService.getProgress(req.user.id);
  sendSuccess(res, data);
});