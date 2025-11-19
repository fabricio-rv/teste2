import * as z from "zod";

export const changePasswordFormSchema = z
   .object({
      currentPassword: z.string(),
      newPassword: z
         .string()
         .min(4, "A senha deve ter pelo menos 4 caracteres.")
         .max(36, "A senha não pode ter mais de 36 caracteres."),
      confirmNewPassword: z
         .string()
         .min(4, "A senha deve ter pelo menos 4 caracteres.")
         .max(36, "A senha não pode ter mais de 36 caracteres."),
   })
   .refine((data) => data.newPassword === data.confirmNewPassword, {
      message: "As senhas não coincidem",
      path: ["confirmNewPassword"],
   });

export type ChangePasswordFormData = z.infer<typeof changePasswordFormSchema>;
