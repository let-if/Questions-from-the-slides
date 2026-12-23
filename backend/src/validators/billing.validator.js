import { z } from "zod";

export const paymentSchema = z.object({
  plan: z.enum(["MONTHLY", "YEARLY"]),
  method: z.enum(["CBE", "TELEBIRR"]),
  reference: z.string().trim().min(6, "Paste the receipt link or the transaction number").max(400, "That text is too long"),
});

export const blockSchema = z.object({
  reason: z.string().trim().min(3, "Write a short reason (at least 3 characters)").max(200, "The reason is too long"),
});
