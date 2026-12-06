// import type { AppLanguage } from "./user";

// // export type DocumentStatus = "UPLOADED" | "PARSING" | "GENERATING" | "DONE" | "FAILED";
// export type DocumentStatus = "UPLOADED" | "PARSING" | "PARSED" | "GENERATING" | "DONE" | "FAILED";
// export interface DocumentItem {
//   id: string;
//   title: string;
//   originalName: string;
//   mimeType: string;
//   fileSize: number;
//   language: AppLanguage;
//   status: DocumentStatus;
//   errorMessage: string | null;
//   summary: string | null;
//   createdAt: string;
//   counts?: { quizzes: number; flashcards: number };
// }

// export interface DocumentList {
//   items: DocumentItem[];
//   total: number;
//   page: number;
//   limit: number;
// }
// export interface SlideChunk {
//   slideNumber: number;
//   text: string;
// }
import type { AppLanguage } from "./user";

export type DocumentStatus = "UPLOADED" | "PARSING" | "PARSED" | "GENERATING" | "DONE" | "FAILED";

export interface DocumentItem {
  id: string;
  title: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  language: AppLanguage;
  status: DocumentStatus;
  errorMessage: string | null;
  summary: string | null;
  slideCount: number | null;
  createdAt: string;
  // counts?: { quizzes: number; flashcards: number };
    counts?: { quizzes: number; flashcards: number; questions?: number };
}

export interface DocumentList {
  items: DocumentItem[];
  total: number;
  page: number;
  limit: number;
}

export interface SlideChunk {
  slideNumber: number;
  text: string;
}
export interface Quota {
  limit: number;
  used: number;
  remaining: number;
  resetsAt: string;
}