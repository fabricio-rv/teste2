// import { Loader2 } from "lucide-react";
// import { type Control, Controller, type FieldErrors } from "react-hook-form";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";

// import * as U from "@/utils/consts";
// import type { ColaboradorFormData, ProlaboreFormData } from "./prolabore-schema";

// interface EnderecoProps {
//   control: Control<{
//     quantidadeDeColaboradores: number;
//     socios: ColaboradorFormData[];
//   }>;
//   socioIndex: number;
//   errors: FieldErrors<ProlaboreFormData>;
//   loadingCep: boolean;
//   onSearchCep: (cep: string) => void;
//   formatCEP: (value: string) => string;
// }

// export function Endereco({
//   control,
//   socioIndex,
//   errors,
//   loadingCep,
//   onSearchCep,
//   formatCEP,
// }: EnderecoProps) {
//   return (
//     <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//       {/* CEP */}
//       <div className="space-y-2">
//         <Label htmlFor={`cep-${socioIndex}`}>CEP</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.endereco.cep`}
//           render={({ field }) => (
//             <div className="relative">
//               <Input
//                 id={`cep-${socioIndex}`}
//                 placeholder="00000-000"
//                 value={formatCEP(field.value)}
//                 onChange={(e) => {
//                   const value = e.target.value.replace(/\D/g, "");
//                   field.onChange(value);
//                   if (value.length === 8) {
//                     onSearchCep(value);
//                   }
//                 }}
//               />
//               {loadingCep && <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin" />}
//             </div>
//           )}
//         />
//         {errors.socios?.[socioIndex]?.endereco?.cep && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.endereco?.cep?.message}
//           </p>
//         )}
//       </div>

//       {/* Tipo de Logradouro */}
//       <div className="space-y-2">
//         <Label htmlFor={`tipoLogradouro-${socioIndex}`}>Tipo de Logradouro</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.endereco.tipoLogradouro`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`tipoLogradouro-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.tiposLogradouro.map((tipo) => (
//                   <SelectItem
//                     key={tipo.value}
//                     value={tipo.value.toString()}
//                     className="hover:bg-green-100 focus:bg-green-100"
//                   >
//                     {tipo.label}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           )}
//         />
//         {errors.socios?.[socioIndex]?.endereco?.tipoLogradouro && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.endereco?.tipoLogradouro?.message}
//           </p>
//         )}
//       </div>

//       {/* Logradouro */}
//       <div className="space-y-2">
//         <Label htmlFor={`logradouro-${socioIndex}`}>Logradouro</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.endereco.logradouro`}
//           render={({ field }) => (
//             <Input id={`logradouro-${socioIndex}`} placeholder="Nome da rua/avenida" {...field} />
//           )}
//         />
//         {errors.socios?.[socioIndex]?.endereco?.logradouro && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.endereco?.logradouro?.message}
//           </p>
//         )}
//       </div>

//       {/* Número */}
//       <div className="space-y-2">
//         <Label htmlFor={`numero-${socioIndex}`}>Número</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.endereco.numero`}
//           render={({ field }) => (
//             <Input id={`numero-${socioIndex}`} placeholder="Número" {...field} />
//           )}
//         />
//         {errors.socios?.[socioIndex]?.endereco?.numero && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.endereco?.numero?.message}
//           </p>
//         )}
//       </div>

//       {/* Bairro */}
//       <div className="space-y-2">
//         <Label htmlFor={`bairro-${socioIndex}`}>Bairro</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.endereco.bairro`}
//           render={({ field }) => (
//             <Input id={`bairro-${socioIndex}`} placeholder="Bairro" {...field} />
//           )}
//         />
//         {errors.socios?.[socioIndex]?.endereco?.bairro && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.endereco?.bairro?.message}
//           </p>
//         )}
//       </div>

//       {/* Cidade */}
//       <div className="space-y-2">
//         <Label htmlFor={`cidade-${socioIndex}`}>Cidade</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.endereco.cidade`}
//           render={({ field }) => (
//             <Input id={`cidade-${socioIndex}`} placeholder="Cidade" {...field} />
//           )}
//         />
//         {errors.socios?.[socioIndex]?.endereco?.cidade && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.endereco?.cidade?.message}
//           </p>
//         )}
//       </div>

//       {/* Estado */}
//       <div className="space-y-2">
//         <Label htmlFor={`estado-${socioIndex}`}>Estado</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.endereco.estado`}
//           render={({ field }) => (
//             <Input id={`estado-${socioIndex}`} placeholder="Estado" {...field} />
//           )}
//         />
//         {errors.socios?.[socioIndex]?.endereco?.estado && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.endereco?.estado?.message}
//           </p>
//         )}
//       </div>

//       {/* Complemento */}
//       <div className="space-y-2">
//         <Label htmlFor={`complemento-${socioIndex}`}>Complemento (opcional)</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.endereco.complemento`}
//           render={({ field }) => (
//             <Input id={`complemento-${socioIndex}`} placeholder="Complemento" {...field} />
//           )}
//         />
//       </div>
//     </div>
//   );
// }
