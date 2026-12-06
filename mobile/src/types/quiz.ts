export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  text: string;
  slideNumber: number | null;
  options: QuizOption[];
}

export interface QuizFull {
  id: string;
  title: string;
  documentId: string;
  questions: QuizQuestion[];
}

export interface QuizSummary {
  id: string;
  title: string;
  questionCount: number;
  attemptCount: number;
  bestScore: number | null;
}

export interface ReviewOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface ReviewQuestion {
  questionId: string;
  text: string;
  slideNumber: number | null;
  explanation: string | null;
  selectedOptionId: string | null;
  correctOptionId: string | null;
  isCorrect: boolean;
  options: ReviewOption[];
}

export interface AttemptResult {
  id: string;
  quizId: string;
  documentId: string;
  score: number;
  totalQuestions: number;
  createdAt: string;
  review: ReviewQuestion[];
}

export type AnswerInput = { questionId: string; optionId: string | null };