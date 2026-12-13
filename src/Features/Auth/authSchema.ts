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

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "البريد الإلكتروني مطلوب")
        .email("صيغة البريد الإلكتروني غير صحيحة"),
    password: passwordSchema,
});

export const registerSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "البريد الإلكتروني مطلوب")
        .email("صيغة البريد الإلكتروني غير صحيحة"),
    displayName: z
        .string()
        .trim()
        .min(2, "الاسم يجب أن يكون حرفين على الأقل")
        .max(100, "الاسم طويل جداً"),
    phoneNumber: z
        .string()
        .trim()
        .min(1, "رقم الهاتف مطلوب")
        .regex(/^\+?[0-9]{10,15}$/, "صيغة رقم الهاتف غير صحيحة"),
    password: passwordSchema,
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;