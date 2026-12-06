export interface ScheduleItem {
  id: string;
  title: string;
  note: string | null;
  date: string; // "2026-12-05"
  time: string; // "14:30"
  remindBefore: number;
  createdAt: string;
}

export interface ScheduleInput {
  title: string;
  note: string | null;
  date: string;
  time: string;
  remindBefore: number;
}