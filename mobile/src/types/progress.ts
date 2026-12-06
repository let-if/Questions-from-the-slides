export interface ProgressOverview {
  attempts: number;
  accuracy: number;
  bestPercent: number;
  documentsStudied: number;
  documentsTotal: number;
  cardsKnown: number;
  cardsReviewed: number;
  cardsTotal: number;
}

export interface StreakInfo {
  current: number;
  longest: number;
  studiedToday: boolean;
}

export interface WeekDay {
  date: string;
  attempts: number;
  cards: number;
}

export interface HistoryItem {
  id: string;
  quizId: string;
  documentId: string;
  documentTitle: string;
  score: number;
  totalQuestions: number;
  percent: number;
  createdAt: string;
}

export interface WeakTopic {
  questionId: string;
  text: string;
  slideNumber: number | null;
  documentId: string;
  documentTitle: string;
  attempts: number;
  wrong: number;
  accuracy: number;
}

export interface ProgressData {
  overview: ProgressOverview;
  streak: StreakInfo;
  week: WeekDay[];
  history: HistoryItem[];
  weakTopics: WeakTopic[];
}