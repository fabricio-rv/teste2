// import { type Control, Controller, type FieldErrors } from "react-hook-form";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import type {
//   ColaboradorFormData,
//   ProlaboreFormData,
// } from "@/DTO/pro-labore/registrar-socio/registrar";
// import * as U from "@/utils/consts";

// interface AdmissaoProps {
//   control: Control<{
//     quantidadeDeColaboradores: number;
//     socios: ColaboradorFormData[];
//   }>;
//   socioIndex: number;
//   errors: FieldErrors<ProlaboreFormData>;
// }

// export function Admissao({ control, socioIndex, errors }: AdmissaoProps) {
//   return (
//     <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//       {/* Indicativo de Admissão */}
//       <div className="space-y-2">
//         <Label htmlFor={`indicativoAdmissao-${socioIndex}`}>Indicativo de Admissão</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.indicativoAdmissao`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`indicativoAdmissao-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.indicativoAdmissao.map((item) => (
//                   <SelectItem
//                     key={item.value}
//                     value={item.value.toString()}
//                     className="hover:bg-green-100 focus:bg-green-100"
//                   >
//                     {item.label}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           )}
//         />
//         {errors.socios?.[socioIndex]?.indicativoAdmissao && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.indicativoAdmissao?.message}
//           </p>
//         )}
//       </div>

//       {/* Tipo de Admissão */}
//       <div className="space-y-2">
//         <Label htmlFor={`tipoAdmissao-${socioIndex}`}>Tipo de Admissão</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.tipoAdmissao`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`tipoAdmissao-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.tipoDeAdmissãoNaRais.map((item) => (
//                   <SelectItem
//                     key={item.value}
//                     value={item.value.toString()}
//                     className="hover:bg-green-100 focus:bg-green-100"
//                   >
//                     {item.label}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           )}
//         />
//         {errors.socios?.[socioIndex]?.tipoAdmissao && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.tipoAdmissao?.message}
//           </p>
//         )}
//       </div>

//       {/* Tipo de Regime Previdenciário */}
//       <div className="space-y-2">
//         <Label htmlFor={`tipoRegimePrevidenciario-${socioIndex}`}>
//           Tipo de Regime Previdenciário
//         </Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.tipoRegimePrevidenciario`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`tipoRegimePrevidenciario-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.tipoRegimePrevidenciario.map((item) => (
//                   <SelectItem
//                     key={item.value}
//                     value={item.value.toString()}
//                     className="hover:bg-green-100 focus:bg-green-100"
//                   >
//                     {item.label}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           )}
//         />
//         {errors.socios?.[socioIndex]?.tipoRegimePrevidenciario && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.tipoRegimePrevidenciario?.message}
//           </p>
//         )}
//       </div>

//       {/* Tipo de Regime Trabalhista */}
//       <div className="space-y-2">
//         <Label htmlFor={`tipoRegimeTrabalhista-${socioIndex}`}>Tipo de Regime Trabalhista</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.tipoRegimeTrabalhista`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`tipoRegimeTrabalhista-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.tipoRegimeTrabalhista.map((item) => (
//                   <SelectItem
//                     key={item.value}
//                     value={item.value.toString()}
//                     className="hover:bg-green-100 focus:bg-green-100"
//                   >
//                     {item.label}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           )}
//         />
//         {errors.socios?.[socioIndex]?.tipoRegimeTrabalhista && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.tipoRegimeTrabalhista?.message}
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }
