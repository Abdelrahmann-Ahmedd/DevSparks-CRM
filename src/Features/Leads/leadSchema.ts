import { z } from "zod";

export const leadSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "الاسم الكامل مطلوب")
      .max(150, "الاسم الكامل يجب ألا يتجاوز 150 حرف"),
    phone: z
      .string()
      .trim()
      .min(8, "رقم الهاتف مطلوب")
      .max(30, "رقم الهاتف غير صحيح"),
    email: z
      .string()
      .trim()
      .email("البريد الإلكتروني غير صحيح")
      .optional()
      .or(z.literal("")),
    campaignName: z.string().trim().max(150).optional().or(z.literal("")),
    sourceId: z.string().min(1, "يجب اختيار المصدر"),
    statusId: z.string().min(1, "يجب اختيار الحالة"),
    statusCategory: z.enum(["Open", "Won", "Lost"]),
    lostReasonId: z.string().optional().or(z.literal("")),
    assignedToUserId: z.string().optional().or(z.literal("")),
    nextActionDate: z.string().optional().or(z.literal("")),
    notes: z.string().trim().max(1000).optional().or(z.literal("")),
    interestIds: z.array(z.number()),
  })
  .superRefine((data, ctx) => {
    if (data.statusCategory === "Lost" && !data.lostReasonId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lostReasonId"],
        message: "يجب اختيار سبب الفقد عندما تكون حالة العميل Lost",
      });
    }
  });

export type LeadFormValues = z.infer<typeof leadSchema>;