export interface Flashcard {
  id: string;
  front: string;
  back: string;
  known: boolean;
}

export interface Deck {
  documentId: string;
  title: string;
  total: number;
  known: number;
  cards: Flashcard[];
}