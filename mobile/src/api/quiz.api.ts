import { api } from "./client";
import type { AnswerInput, AttemptResult, QuizFull, QuizSummary } from "../types/quiz";

export const quizApi = {
  byDocument: async (documentId: string) =>
    (await api.get(`/quizzes/by-document/${documentId}`)).data.data as QuizSummary | null,

  get: async (quizId: string) => (await api.get(`/quizzes/${quizId}`)).data.data as QuizFull,

  submit: async ({ quizId, answers }: { quizId: string; answers: AnswerInput[] }) =>
    (await api.post(`/quizzes/${quizId}/attempts`, { answers })).data.data as AttemptResult,

  attempt: async (attemptId: string) =>
    (await api.get(`/quizzes/attempts/${attemptId}`)).data.data as AttemptResult,
};