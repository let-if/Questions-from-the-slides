import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import * as quizService from "../services/quiz.service.js";

export const byDocument = asyncHandler(async (req, res) => {
  const data = await quizService.getQuizForDocument(req.user.id, req.params.documentId);
  sendSuccess(res, data);
});

export const getQuiz = asyncHandler(async (req, res) => {
  const data = await quizService.getQuiz(req.user.id, req.params.quizId);
  sendSuccess(res, data);
});

export const submitAttempt = asyncHandler(async (req, res) => {
  const data = await quizService.submitAttempt(req.user.id, req.params.quizId, req.body.answers);
  sendSuccess(res, data, "Quiz submitted", 201);
});

export const getAttempt = asyncHandler(async (req, res) => {
  const data = await quizService.getAttempt(req.user.id, req.params.attemptId);
  sendSuccess(res, data);
});

export const listAttempts = asyncHandler(async (req, res) => {
  const data = await quizService.listAttempts(req.user.id, req.params.quizId);
  sendSuccess(res, data);
});