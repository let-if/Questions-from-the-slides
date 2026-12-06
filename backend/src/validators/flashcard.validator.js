import { z } from "zod";

export const setProgressSchema = z.object({
  known: z.boolean(),
});