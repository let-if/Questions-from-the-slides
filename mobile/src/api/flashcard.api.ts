import { api } from "./client";
import type { Deck } from "../types/flashcard";

export const flashcardApi = {
  deck: async (documentId: string) =>
    (await api.get(`/flashcards/by-document/${documentId}`)).data.data as Deck,

  setProgress: async (flashcardId: string, known: boolean) =>
    (await api.put(`/flashcards/${flashcardId}/progress`, { known })).data.data as {
      flashcardId: string;
      known: boolean;
    },

  reset: async (documentId: string) => {
    await api.post(`/flashcards/by-document/${documentId}/reset`);
  },
};