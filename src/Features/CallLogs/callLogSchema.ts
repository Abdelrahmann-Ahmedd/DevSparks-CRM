import { z } from "zod";

export const callLogSchema = z.object({
  leadId: z.string().min(1, "يجب اختيار العميل المحتمل (Lead)"),
  outcome: z
    .string()
    .trim()
    .min(1, "نتيجة المكالمة مطلوبة")
    .max(100, "نتيجة المكالمة يجب ألا تتجاوز 100 حرف"),
  notes: z
    .string()
    .trim()
    .max(1000, "الملاحظات يجب ألا تتجاوز 1000 حرف")
    .optional()
    .or(z.literal("")),
  callDate: z.string().optional().or(z.literal("")),
  nextActionDate: z.string().optional().or(z.literal("")),
});

export type CallLogFormValues = z.infer<typeof callLogSchema>;