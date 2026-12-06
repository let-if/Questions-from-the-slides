export type Translate = (key: string, options?: any) => string;

export const REMIND_OPTIONS = [0, 10, 30, 60, 1440] as const;

type WithWhen = { date: string; time: string; remindBefore: number };

const pad = (n: number) => String(n).padStart(2, "0");

export const toDateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayKey = () => toDateKey(new Date());

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, days: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + days);
  return toDateKey(d);
}

// the moment the event starts, in the phone's local time
export function eventDate(item: { date: string; time: string }): Date {
  const [y, m, d] = item.date.split("-").map(Number);
  const [hh, mm] = item.time.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

// the moment the notification should fire
export const reminderDate = (item: WithWhen) =>
  new Date(eventDate(item).getTime() - item.remindBefore * 60 * 1000);

export function formatTime12(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad(m)} ${h >= 12 ? "PM" : "AM"}`;
}

// "Friday, December 5" in the app language (uses our own names, so Amharic works on every phone)
export function formatDateLong(key: string, t: Translate): string {
  const d = parseDateKey(key);
  return `${t(`plan.weekdaysLong.${d.getDay()}`)}, ${t(`plan.months.${d.getMonth()}`)} ${d.getDate()}`;
}

// 42 day cells for a month grid (weeks start on Sunday)
export function buildMonth(year: number, month: number) {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return { key: toDateKey(d), day: d.getDate(), inMonth: d.getMonth() === month };
  });
}

// next full hour as "HH:00" (default time for a new plan)
export function nextHour(): string {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  d.setHours(d.getHours() + 1);
  return `${pad(d.getHours())}:00`;
}