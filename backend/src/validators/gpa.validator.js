import { z } from "zod";

export const GRADES = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "F"];

const courseSchema = z.object({
  name: z.string().trim().min(1, "Course name is required").max(80, "Course name is too long"),
  credits: z.number().positive("Credits must be above 0").max(30, "Credits are too high"),
  grade: z.enum(GRADES).nullable(),
});

export const semesterSchema = z.object({
  name: z.string().trim().min(1, "Semester name is required").max(60, "Semester name is too long"),
  courses: z.array(courseSchema).max(20, "Up to 20 courses per semester"),
});