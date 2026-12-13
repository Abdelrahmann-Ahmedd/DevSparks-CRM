import { z } from "zod";

export const interestSchema = z.object({
    name: z
    .string()
    .trim()
    .min(1, "اسم الاهتمام مطلوب")
    .max(100, "اسم الاهتمام يجب ألا يتجاوز 100 حرف"),
    isActive: z.boolean(),
});

export type InterestFormValues = z.infer<typeof interestSchema>;