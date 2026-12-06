import { useMutation, useQuery } from "@tanstack/react-query";
import { flashcardApi } from "../api/flashcard.api";

// gcTime: 0 -> the deck is never served from an old cache, so "known" flags are always fresh
export const useDeck = (documentId: string) =>
  useQuery({
    queryKey: ["flashcards", "deck", documentId],
    queryFn: () => flashcardApi.deck(documentId),
    gcTime: 0,
  });

export const useSetCardProgress = () =>
  useMutation({
    mutationFn: ({ flashcardId, known }: { flashcardId: string; known: boolean }) =>
      flashcardApi.setProgress(flashcardId, known),
  });

export const useResetDeck = () =>
  useMutation({ mutationFn: (documentId: string) => flashcardApi.reset(documentId) });