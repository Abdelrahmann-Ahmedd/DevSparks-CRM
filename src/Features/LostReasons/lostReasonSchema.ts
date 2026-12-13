import { z } from "zod";

export const lostReasonSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "سبب الفقد مطلوب")
    .max(100, "سبب الفقد يجب ألا يتجاوز 100 حرف"),
  isActive: z.boolean(),
});

export type LostReasonFormValues = z.infer<typeof lostReasonSchema>;