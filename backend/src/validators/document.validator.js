import { z } from "zod";

export const uploadSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  language: z.enum(["EN", "AM", "OM"]).optional(),
});