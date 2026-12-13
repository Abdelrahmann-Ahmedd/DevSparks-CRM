import { z } from "zod";

export const sourceSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "اسم المصدر مطلوب")
        .max(100, "اسم المصدر يجب ألا يتجاوز 100 حرف"),
    isActive: z.boolean(),
});

export type SourceFormValues = z.infer<typeof sourceSchema>;