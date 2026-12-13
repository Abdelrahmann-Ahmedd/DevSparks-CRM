import { z } from "zod";

const passwordSchema = z
  .string()
  .min(1, "كلمة المرور مطلوبة")
  .min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل")
  .regex(/[A-Z]/, "كلمة المرور يجب أن تحتوي على حرف كبير واحد على الأقل (A-Z)")
  .regex(/[a-z]/, "كلمة المرور يجب أن تحتوي على حرف صغير واحد على الأقل (a-z)")
  .regex(/[0-9]/, "كلمة المرور يجب أن تحتوي على رقم واحد على الأقل (0-9)")
  .regex(
    /[^a-zA-Z0-9]/,
    "كلمة المرور يجب أن تحتوي على رمز خاص واحد على الأقل (!@#$...)"
  );

export const salespersonUpdateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "الاسم الكامل مطلوب")
    .max(150, "الاسم يجب ألا يتجاوز 150 حرف"),
  email: z
    .string()
    .trim()
    .min(1, "البريد الإلكتروني مطلوب")
    .email("البريد الإلكتروني غير صحيح")
    .max(150, "البريد الإلكتروني طويل جداً"),
  phoneNumber: z.string().trim().max(30).optional().or(z.literal("")),
  isActive: z.boolean(),
});

export const salespersonCreateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "الاسم الكامل مطلوب")
    .max(150, "الاسم يجب ألا يتجاوز 150 حرف"),
  email: z
    .string()
    .trim()
    .min(1, "البريد الإلكتروني مطلوب")
    .email("البريد الإلكتروني غير صحيح")
    .max(150, "البريد الإلكتروني طويل جداً"),
  phoneNumber: z
    .string()
    .trim()
    .min(1, "رقم الهاتف مطلوب")
    .regex(/^\+?[0-9]{10,15}$/, "صيغة رقم الهاتف غير صحيحة"),
  password: passwordSchema,
  isActive: z.boolean().optional(),
});

export type SalespersonUpdateFormValues = z.infer<typeof salespersonUpdateSchema>;
export type SalespersonCreateFormValues = z.infer<typeof salespersonCreateSchema>;
export type SalespersonFormValues = SalespersonCreateFormValues;