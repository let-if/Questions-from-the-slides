import { z } from "zod";

export const submitAttemptSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        optionId: z.string().min(1).nullable().optional(),
      })
    )
    .max(200),
});