import { validarNumeroCelular } from "../../../utils/validarNumeroCelular";
import { validatorCPF } from "../../../utils/validatorCPF";
import { z } from "zod";


export const step1Schema = z.object({
    fullName: z.string().min(1, "Por favor, informe seu nome completo."),
    cpf: z
        .string()
        .min(1, "Por favor, informe seu CPF.")
        .transform(cpf => cpf.replace(/\D/g, ""))
        .refine(validatorCPF, "Por favor, insira um número de CPF válido."),
    email: z.string().email("Digite um e-mail válido."),
    phoneNumber: z
        .union([z.string().length(0), z.string().min(1)])
        .optional()
        .refine(
            (value) => {
                if (!value || value === "") return true;
                return validarNumeroCelular(value);
            },
            "Por favor, informe um número de celular válido."
        )
        .transform(value => value === "" ? undefined : value),
});

export type Step1FormData = z.infer<typeof step1Schema>;