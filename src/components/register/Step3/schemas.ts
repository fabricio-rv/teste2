import { z } from "zod";
import { estadosDoBrasil } from "../../../utils/consts";

const estadosSiglas = estadosDoBrasil.map(estado => estado.value);

export const step3Schema = z.object({
    cep: z
        .string()
        .optional()
        .or(z.literal(''))
        .refine((value) => {
            if (!value || value.trim() === "") return true;

            const numericValue = value.replace(/[^0-9]/g, "");
            return numericValue.length === 8;
        }, "CEP deve conter 8 dígitos"),

    estado: z
        .string()
        .optional()
        .or(z.literal(''))
        .refine((value) => {
            if (!value || value.trim() === "") return true;

            return !!estadosDoBrasil.find((estado) =>
                estado.value === value || estado.label.includes(value)
            ) || estadosSiglas.includes(value);
        }, "Estado inválido"),

    cidade: z
        .string()
        .optional()
        .or(z.literal('')),

    bairro: z
        .string()
        .optional()
        .or(z.literal('')),

    logradouro: z
        .string()
        .optional()
        .or(z.literal('')),
}).refine((data) => {
    const hasAnyField = data.cep || data.estado || data.cidade || data.bairro || data.logradouro;

    if (hasAnyField) {
        const requiredFields = ['cep', 'estado', 'cidade'];
        return requiredFields.every(field =>
            data[field as keyof typeof data] &&
            data[field as keyof typeof data]!.trim() !== ""
        );
    }

    return true;
}, {
    message: "Para preencher o endereço, é necessário informar CEP, Estado e Cidade",
    path: ["cep"]
});

export type Step3FormData = z.infer<typeof step3Schema>;