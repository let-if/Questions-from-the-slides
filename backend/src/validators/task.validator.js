import { z } from "zod";

export const TASK_REMIND = [0, 60, 1440, 2880, 10080];

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must look like 2026-12-12")
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
  }, "Invalid date");

const timeString = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must look like 17:00");

const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max, "Text is too long")
    .nullish()
    .transform((v) => (v ? v : null));

export const taskSchema = z.object({
  type: z.enum(["ASSIGNMENT", "EXAM"]),
  title: z.string().trim().min(1, "Title is required").max(120, "Title is too long"),
  course: optionalText(80),
  note: optionalText(500),
  dueDate: dateString,
  dueTime: timeString,
  remindBefore: z
    .array(z.number().int().refine((v) => TASK_REMIND.includes(v), "Invalid reminder option"))
    .max(5)
    .transform((arr) => [...new Set(arr)].sort((a, b) => a - b)),
});

export const completeSchema = z.object({ completed: z.boolean() });