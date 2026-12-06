import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import * as flashcardService from "../services/flashcard.service.js";

export const deck = asyncHandler(async (req, res) => {
  const data = await flashcardService.getDeck(req.user.id, req.params.documentId);
  sendSuccess(res, data);
});

export const setProgress = asyncHandler(async (req, res) => {
  const data = await flashcardService.setProgress(req.user.id, req.params.flashcardId, req.body.known);
  sendSuccess(res, data);
});

export const reset = asyncHandler(async (req, res) => {
  await flashcardService.resetDeck(req.user.id, req.params.documentId);
  sendSuccess(res, null, "Progress reset");
});