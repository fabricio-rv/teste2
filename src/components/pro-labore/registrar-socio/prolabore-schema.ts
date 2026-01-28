import { z } from "zod";
import { validarNumeroCelularBrasileiro } from "@/utils/validarNumeroCelular";
import { validatorCPF } from "@/utils/validatorCPF";

export const enderecoSchema = z.object({
  cep: z.string().min(1, "CEP é obrigatório"),
  estado: z.string().min(1, "Estado é obrigatório"),
  cidade: z.string().min(1, "Cidade é obrigatória"),
  bairro: z.string().min(1, "Bairro é obrigatório"),
  logradouro: z.string().min(1, "Endereço é obrigatório"),
  numero: z.string().min(1, "Número é obrigatório"),
  complemento: z.string().optional(),
  tipoLogradouro: z.number({
    required_error: "Tipo de logradouro é obrigatório",
    invalid_type_error: "Valor inválido",
  }),
});

export const dependenteSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  cpf: z.string().min(1, "CPF é obrigatório").refine(validatorCPF, "CPF inválido"),
  dataNasc: z.date({
    required_error: "Data de nascimento é obrigatória",
    invalid_type_error: "Data inválida",
  }),
  parentesco: z.string({
    required_error: "Parentesco é obrigatório",
    invalid_type_error: "Valor inválido",
  }),
  sexo: z.number({
    required_error: "Sexo é obrigatório",
    invalid_type_error: "Valor inválido",
  }),
  estadoCivil: z.number({
    required_error: "Estado civil é obrigatório",
    invalid_type_error: "Valor inválido",
  }),
  escolaridade: z.number({
    required_error: "Grau de instrução é obrigatório",
    invalid_type_error: "Valor inválido",
  }),
  formaControleIR: z.number({
    required_error: "Forma de controle do IR é obrigatória",
    invalid_type_error: "Valor inválido",
  }),
  fumante: z.number({
    required_error: "Fumante é obrigatório",
    invalid_type_error: "Valor inválido",
  }),
  consomeAlcool: z.number({
    required_error: "Consome álcool é obrigatório",
    invalid_type_error: "Valor inválido",
  }),
});

export const colaboradorSchema = z
  .object({
    nome: z.string().min(1, "Nome é obrigatório"),
    cpf: z.string().min(1, "CPF é obrigatório").refine(validatorCPF, "CPF inválido"),
    telefone: z.string().refine((value) => {
      return validarNumeroCelularBrasileiro(value);
    }, "Por favor, informe um número de celular válido no formato +55 (55) 95555-5555."),
    email: z.string().min(1, "Por favor, informe o e-mail").email("Digite um e-mail válido."),
    dataAdmissao: z.date({
      required_error: "Data de admissão é obrigatória",
      invalid_type_error: "Data inválida",
    }),
    dataNasc: z.date({
      required_error: "Data de nascimento é obrigatória",
      invalid_type_error: "Data inválida",
    }),
    endereco: enderecoSchema,
    ufNasc: z.string().min(1, "Estado de nascimento é obrigatório"),
    cidadeNasc: z.string().min(1, "Município de nascimento é obrigatório"),
    sexo: z.number({
      required_error: "Sexo é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    racaCor: z.number({
      required_error: "Raça/Cor é obrigatória",
      invalid_type_error: "Valor inválido",
    }),
    defFisica: z.number({
      required_error: "Deficiência física é obrigatória",
      invalid_type_error: "Valor inválido",
    }),
    defVisual: z.number({
      required_error: "Deficiência visual é obrigatória",
      invalid_type_error: "Valor inválido",
    }),
    defAuditiva: z.number({
      required_error: "Deficiência auditiva é obrigatória",
      invalid_type_error: "Valor inválido",
    }),
    defIntelectual: z.number({
      required_error: "Deficiência intelectual é obrigatória",
      invalid_type_error: "Valor inválido",
    }),
    defPental: z.number({
      required_error: "Deficiência mental é obrigatória",
      invalid_type_error: "Valor inválido",
    }),
    defCota: z.number({
      required_error: "PCD cotista é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    defReabilitado: z.number({
      required_error: "Deficiência reabilitado é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    estadoCivil: z.number({
      required_error: "Estado civil é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    escolaridade: z.number({
      required_error: "Grau de instrução é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    tipoContrato: z.number({
      required_error: "Tipo de contrato é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    optanteFGTS: z.number({
      required_error: "Optante FGTS é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    tipoVinculo: z.number({
      required_error: "Tipo de vínculo é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    categoriaContrato: z.number({
      required_error: "Categoria de contrato é obrigatória",
      invalid_type_error: "Valor inválido",
    }),
    categoriaESocial: z.number({
      required_error: "Categoria eSocial é obrigatória",
      invalid_type_error: "Valor inválido",
    }),
    tipoSalario: z.number({
      required_error: "Tipo de salário é obrigatório",
      invalid_type_error: "",
    }),
    salario: z
      .number({
        required_error: "Salário é obrigatório",
        invalid_type_error: "Valor inválido",
      })
      .min(0, "Salário deve ser maior ou igual a zero"),
    agenteNocivo: z.string({
      required_error: "Agente nocivo é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    jaExposto: z.number({
      required_error: "Já exposto é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    nomeMae: z.string().min(1, "Nome da mãe é obrigatório"),
    indicativoAdmissao: z.number({
      required_error: "Indicativo de admissão é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    tipoAdmissao: z.number({
      required_error: "Tipo de admissão é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    tipoRegimePrevidenciario: z.number({
      required_error: "Tipo de regime previdenciário é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    tipoRegimeTrabalhista: z.number({
      required_error: "Tipo de regime trabalhista é obrigatório",
      invalid_type_error: "Valor inválido",
    }),
    dependentes: z
      .array(dependenteSchema)
      .optional()
      .transform((val) => val ?? []),
  })
  .transform((data) => ({
    ...data,
    dependentes: data.dependentes ?? [],
  }));

export const prolaboreFormSchema = z.object({
  quantidadeDeColaboradores: z.number().min(1, "Informe a quantidade de socios"),
  socios: z.array(colaboradorSchema),
});

export type DependenteFormData = z.infer<typeof dependenteSchema>;
export type ColaboradorFormData = z.infer<typeof colaboradorSchema>;
export type ProlaboreFormData = z.infer<typeof prolaboreFormSchema>;
export type EnderecoFormData = z.infer<typeof enderecoSchema>;
