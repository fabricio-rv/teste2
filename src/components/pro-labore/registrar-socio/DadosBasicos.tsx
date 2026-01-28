// import { type Control, Controller, type FieldErrors } from "react-hook-form";
// import { toast } from "sonner";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import type {
//   ColaboradorFormData,
//   ProlaboreFormData,
// } from "@/DTO/pro-labore/registrar-socio/registrar";

// interface DadosBasicosProps {
//   control: Control<{
//     quantidadeDeColaboradores: number;
//     socios: ColaboradorFormData[];
//   }>;
//   socioIndex: number;
//   errors: FieldErrors<ProlaboreFormData>;
//   formatCPF: (value: string) => string;
//   formatPhone: (value: string) => string;
//   calcularIdade: (dataNascimento: Date) => number;
// }

// export function DadosBasicos({
//   control,
//   socioIndex,
//   errors,
//   formatCPF,
//   formatPhone,
//   calcularIdade,
// }: DadosBasicosProps) {
//   return (
//     <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//       {/* Nome completo */}
//       <div className="space-y-2">
//         <Label htmlFor={`nome-${socioIndex}`}>Nome completo</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.nome`}
//           render={({ field }) => (
//             <Input id={`nome-${socioIndex}`} placeholder="Digite o nome completo" {...field} />
//           )}
//         />
//         {errors.socios?.[socioIndex]?.nome && (
//           <p className="text-sm text-destructive">{errors.socios[socioIndex]?.nome?.message}</p>
//         )}
//       </div>

//       {/* CPF */}
//       <div className="space-y-2">
//         <Label htmlFor={`cpf-${socioIndex}`}>CPF</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.cpf`}
//           render={({ field }) => (
//             <Input
//               id={`cpf-${socioIndex}`}
//               placeholder="000.000.000-00"
//               value={formatCPF(field.value)}
//               onChange={(e) => {
//                 const value = e.target.value.replace(/\D/g, "");
//                 field.onChange(value);
//               }}
//             />
//           )}
//         />
//         {errors.socios?.[socioIndex]?.cpf && (
//           <p className="text-sm text-destructive">{errors.socios[socioIndex]?.cpf?.message}</p>
//         )}
//       </div>

//       {/* Email */}
//       <div className="space-y-2">
//         <Label htmlFor={`email-${socioIndex}`}>E-mail</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.email`}
//           render={({ field }) => (
//             <Input
//               id={`email-${socioIndex}`}
//               type="email"
//               placeholder="exemplo@email.com"
//               {...field}
//             />
//           )}
//         />
//         {errors.socios?.[socioIndex]?.email && (
//           <p className="text-sm text-destructive">{errors.socios[socioIndex]?.email?.message}</p>
//         )}
//       </div>

//       {/* Telefone */}
//       <div className="space-y-2">
//         <Label htmlFor={`telefone-${socioIndex}`}>Telefone</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.telefone`}
//           render={({ field }) => (
//             <Input
//               id={`telefone-${socioIndex}`}
//               placeholder="(11) 99999-9999"
//               value={formatPhone(field.value)}
//               onChange={(e) => {
//                 const value = e.target.value.replace(/\D/g, "");
//                 field.onChange(value);
//               }}
//             />
//           )}
//         />
//         {errors.socios?.[socioIndex]?.telefone && (
//           <p className="text-sm text-destructive">{errors.socios[socioIndex]?.telefone?.message}</p>
//         )}
//       </div>

//       {/* Data de Admissão */}
//       <div className="space-y-2">
//         <Label htmlFor={`dataAdmissao-${socioIndex}`}>Data de Admissão</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.dataAdmissao`}
//           render={({ field }) => (
//             <Input
//               type="date"
//               value={field.value ? field.value.toISOString().split("T")[0] : ""}
//               onChange={(e) => {
//                 const date = e.target.value ? new Date(e.target.value) : new Date();
//                 field.onChange(date);
//               }}
//               className="w-full"
//             />
//           )}
//         />
//         {errors.socios?.[socioIndex]?.dataAdmissao && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.dataAdmissao?.message}
//           </p>
//         )}
//       </div>

//       {/* Data de Nascimento */}
//       <div className="space-y-2">
//         <Label htmlFor={`dataNasc-${socioIndex}`}>Data de Nascimento</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.dataNasc`}
//           render={({ field }) => {
//             const hoje = new Date();
//             const maxDate = new Date();
//             maxDate.setFullYear(hoje.getFullYear() - 16);
//             const maxDateString = maxDate.toISOString().split("T")[0];

//             return (
//               <Input
//                 type="date"
//                 id={`dataNasc-${socioIndex}`}
//                 value={field.value ? field.value.toISOString().split("T")[0] : ""}
//                 onChange={(e) => {
//                   const selectedDate = new Date(e.target.value);
//                   const idade = calcularIdade(selectedDate);

//                   if (idade < 16) {
//                     toast.error("O sócio deve ter pelo menos 16 anos de idade");
//                     return;
//                   }

//                   field.onChange(selectedDate);
//                 }}
//                 max={maxDateString}
//                 className="w-full"
//               />
//             );
//           }}
//         />
//         {errors.socios?.[socioIndex]?.dataNasc && (
//           <p className="text-sm text-destructive">{errors.socios[socioIndex]?.dataNasc?.message}</p>
//         )}
//       </div>
//     </div>
//   );
// }
