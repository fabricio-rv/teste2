// import { type Control, Controller, type FieldErrors, type UseFormSetValue } from "react-hook-form";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Separator } from "@/components/ui/separator";
// import type { ColaboradorFormData, ProlaboreFormData } from "./prolabore-schema";

// // Tipo com dependentes opcional
// export type ProlaboreFormValues = {
//   quantidadeDeColaboradores: number;
//   socios: Array<{
//     nome: string;
//     cpf: string;
//     telefone: string;
//     email: string;
//     dataAdmissao: Date;
//     dataNasc: Date;
//     endereco: {
//       cep: string;
//       estado: string;
//       cidade: string;
//       bairro: string;
//       logradouro: string;
//       numero: string;
//       tipoLogradouro: number;
//       complemento?: string;
//     };
//     ufNasc: string;
//     cidadeNasc: string;
//     sexo: number;
//     racaCor: number;
//     defFisica: number;
//     defVisual: number;
//     defAuditiva: number;
//     defIntelectual: number;
//     defPental: number;
//     defCota: number;
//     defReabilitado: number;
//     estadoCivil: number;
//     escolaridade: number;
//     tipoContrato: number;
//     optanteFGTS: number;
//     tipoVinculo: number;
//     categoriaContrato: number;
//     categoriaESocial: number;
//     tipoSalario: number;
//     salario: number;
//     agenteNocivo: string;
//     jaExposto: number;
//     nomeMae: string;
//     indicativoAdmissao: number;
//     tipoAdmissao: number;
//     tipoRegimePrevidenciario: number;
//     tipoRegimeTrabalhista: number;
//     dependentes?: Array<{
//       nome: string;
//       cpf: string;
//       dataNasc: Date;
//       parentesco: string;
//       sexo: number;
//       estadoCivil: number;
//       escolaridade: number;
//       formaControleIR: number;
//       fumante: number;
//       consomeAlcool: number;
//     }>;
//   }>;
// };

// interface QuantidadeSociosProps {
//   control: Control<ProlaboreFormValues>;
//   options: Array<{ value: number; label: string }>;
//   errors: FieldErrors<ProlaboreFormData>;
//   getValues: () => ProlaboreFormValues;
//   setValue: UseFormSetValue<ProlaboreFormValues>;
//   canAddMoreSocios: (num: number) => boolean;
//   getColaboradorDefaultValues: () => ColaboradorFormData;
// }

// export function QuantidadeSocios({
//   control,
//   options,
//   errors,
//   getValues,
//   setValue,
//   canAddMoreSocios,
//   getColaboradorDefaultValues,
// }: QuantidadeSociosProps) {
//   const handleChange = (value: string) => {
//     const numValue = parseInt(value, 10);

//     if (!canAddMoreSocios(numValue)) {
//       return;
//     }

//     const currentSocios = getValues().socios;
//     const newSocios = Array(numValue)
//       .fill(null)
//       .map((_, i) => currentSocios[i] || getColaboradorDefaultValues());

//     setValue("socios", newSocios);
//   };

//   return (
//     <div className="space-y-4">
//       <Label htmlFor="quantidade-socios">Quantidade de sócios:</Label>
//       <Controller
//         control={control}
//         name="quantidadeDeColaboradores"
//         render={({ field }) => (
//           <Select
//             value={field.value?.toString()}
//             onValueChange={(value) => {
//               field.onChange(parseInt(value, 10));
//               handleChange(value);
//             }}
//           >
//             <SelectTrigger id="quantidade-socios" className="w-full">
//               <SelectValue placeholder="Selecione a quantidade" />
//             </SelectTrigger>
//             <SelectContent>
//               {options.map((option) => (
//                 <SelectItem
//                   key={option.value}
//                   value={option.value.toString()}
//                   className="hover:bg-green-100 focus:bg-green-100"
//                 >
//                   {option.label} sócio(s)
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//         )}
//       />
//       {errors.quantidadeDeColaboradores && (
//         <p className="text-sm text-destructive">{errors.quantidadeDeColaboradores.message}</p>
//       )}
//       <Separator />
//     </div>
//   );
// }
