export type TaskType = "ASSIGNMENT" | "EXAM";

export interface AcademicTask {
  id: string;
  type: TaskType;
  title: string;
  course: string | null;
  note: string | null;
  dueDate: string; // "2026-12-12"
  dueTime: string; // "17:00"
  remindBefore: number[];
  completedAt: string | null;
  createdAt: string;
}

export interface TaskInput {
  type: TaskType;
  title: string;
  course: string | null;
  note: string | null;
  dueDate: string;
  dueTime: string;
  remindBefore: number[];
}