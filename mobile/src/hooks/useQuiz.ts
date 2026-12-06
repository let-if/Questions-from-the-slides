import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { quizApi } from "../api/quiz.api";

export const useDocumentQuiz = (documentId: string, enabled: boolean) =>
  useQuery({
    queryKey: ["quizzes", "by-document", documentId],
    queryFn: () => quizApi.byDocument(documentId),
    enabled,
  });

export const useQuiz = (quizId: string) =>
  useQuery({ queryKey: ["quizzes", quizId], queryFn: () => quizApi.get(quizId) });

export const useAttempt = (attemptId: string) =>
  useQuery({ queryKey: ["attempts", attemptId], queryFn: () => quizApi.attempt(attemptId) });

export function useSubmitAttempt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: quizApi.submit,
    // refresh "attempts / best score" on the document screen
    onSuccess: () => qc.invalidateQueries({ queryKey: ["quizzes", "by-document"] }),
  });
}