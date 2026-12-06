import { z } from "zod";

export const REMIND_OPTIONS = [0, 10, 30, 60, 1440];

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must look like 2026-12-05")
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
  }, "Invalid date");

const timeString = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must look like 14:30");

export const scheduleSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120, "Title is too long"),
  note: z
    .string()
    .trim()
    .max(500, "Note is too long")
    .nullish()
    .transform((v) => (v ? v : null)),
  date: dateString,
  time: timeString,
  remindBefore: z.number().int().refine((v) => REMIND_OPTIONS.includes(v), "Invalid reminder option"),
});