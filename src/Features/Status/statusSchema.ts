import { z } from "zod";

export const statusSchema = z.object({
    name: z
    .string()
    .trim()
    .min(1, "اسم الحالة مطلوب")
    .max(100, "اسم الحالة يجب ألا يتجاوز 100 حرف"),
    isActive: z.boolean(),
});

export type StatusFormValues = z.infer<typeof statusSchema>;