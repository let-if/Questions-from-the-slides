import type { AcademicTask } from "../types/task";
import { addDays, eventDate, formatTime12, parseDateKey, todayKey, type Translate } from "./schedule";

export const TASK_REMIND = [0, 60, 1440, 2880, 10080] as const;

export const dueAt = (task: { dueDate: string; dueTime: string }) =>
  eventDate({ date: task.dueDate, time: task.dueTime });

export const isOverdue = (task: AcademicTask) => !task.completedAt && dueAt(task).getTime() < Date.now();

export type TaskGroup = "overdue" | "today" | "tomorrow" | "week" | "later";

export function groupOf(task: AcademicTask): TaskGroup {
  if (isOverdue(task)) return "overdue";
  const today = todayKey();
  if (task.dueDate === today) return "today";
  if (task.dueDate === addDays(today, 1)) return "tomorrow";
  if (task.dueDate <= addDays(today, 7)) return "week";
  return "later";
}

const daysBetween = (a: string, b: string) =>
  Math.round((parseDateKey(b).getTime() - parseDateKey(a).getTime()) / 86400000);

export type Tone = "danger" | "warn" | "ok" | "muted";

export function dueLabel(task: AcademicTask, t: Translate): { text: string; tone: Tone } {
  if (task.completedAt) return { text: t("tasks.done"), tone: "ok" };

  const mins = Math.round((dueAt(task).getTime() - Date.now()) / 60000);
  if (mins < 0) {
    const abs = -mins;
    if (abs < 60) return { text: t("tasks.overdueMin", { count: abs }), tone: "danger" };
    if (abs < 1440) return { text: t("tasks.overdueHours", { count: Math.round(abs / 60) }), tone: "danger" };
    return { text: t("tasks.overdueDays", { count: Math.floor(abs / 1440) }), tone: "danger" };
  }
  if (mins < 60) return { text: t("tasks.inMin", { count: Math.max(mins, 1) }), tone: "warn" };

  const today = todayKey();
  if (task.dueDate === today) return { text: t("tasks.todayLabel"), tone: "warn" };
  if (task.dueDate === addDays(today, 1)) return { text: t("tasks.tomorrowLabel"), tone: "warn" };

  const d = daysBetween(today, task.dueDate);
  return { text: t("tasks.inDays", { count: d }), tone: d <= 3 ? "warn" : "muted" };
}

// "Fri 12 December"
export function formatDateShort(key: string, t: Translate) {
  const d = parseDateKey(key);
  return `${t(`progress.days.${d.getDay()}`)} ${d.getDate()} ${t(`plan.months.${d.getMonth()}`)}`;
}

export const formatDue = (task: { dueDate: string; dueTime: string }, t: Translate) =>
  `${formatDateShort(task.dueDate, t)} · ${formatTime12(task.dueTime)}`;