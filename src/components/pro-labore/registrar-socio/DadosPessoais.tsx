// import { Loader2 } from "lucide-react";
// import { type Control, Controller, type FieldErrors, type UseFormWatch } from "react-hook-form";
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

// interface DadosPessoaisProps {
//   control: Control<{
//     quantidadeDeColaboradores: number;
//     socios: ColaboradorFormData[];
//   }>;
//   socioIndex: number;
//   errors: FieldErrors<ProlaboreFormData>;
//   watch: UseFormWatch<ProlaboreFormData>;
//   loadingCities: boolean;
//   onSearchCities: (uf: string) => void;
//   getCityOptions: () => Array<{ value: string; label: string }>;
// }

// export function DadosPessoais({
//   control,
//   socioIndex,
//   errors,
//   watch,
//   loadingCities,
//   onSearchCities,
//   getCityOptions,
// }: DadosPessoaisProps) {
//   return (
//     <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//       {/* Estado de Nascimento */}
//       <div className="space-y-2">
//         <Label htmlFor={`ufNasc-${socioIndex}`}>Estado de Nascimento</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.ufNasc`}
//           render={({ field }) => (
//             <Select
//               value={field.value}
//               onValueChange={(value) => {
//                 field.onChange(value);
//                 if (value && value.length === 2) {
//                   onSearchCities(value);
//                 }
//               }}
//             >
//               <SelectTrigger id={`ufNasc-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione o estado" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.estadosDoBrasil.map((estado) => (
//                   <SelectItem
//                     key={estado.value}
//                     value={estado.value}
//                     className="hover:bg-green-100 focus:bg-green-100"
//                   >
//                     {estado.label}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           )}
//         />
//         {errors.socios?.[socioIndex]?.ufNasc && (
//           <p className="text-sm text-destructive">{errors.socios[socioIndex]?.ufNasc?.message}</p>
//         )}
//       </div>

//       {/* Município de Nascimento */}
//       <div className="space-y-2">
//         <Label htmlFor={`cidadeNasc-${socioIndex}`}>Município de Nascimento</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.cidadeNasc`}
//           render={({ field }) => (
//             <div className="relative">
//               <Select
//                 value={field.value}
//                 onValueChange={field.onChange}
//                 disabled={!watch(`socios.${socioIndex}.ufNasc`) || loadingCities}
//               >
//                 <SelectTrigger id={`cidadeNasc-${socioIndex}`}>
//                   <SelectValue
//                     placeholder={
//                       loadingCities
//                         ? "Carregando cidades..."
//                         : watch(`socios.${socioIndex}.ufNasc`)
//                           ? "Selecione a cidade"
//                           : "Selecione primeiro o estado"
//                     }
//                   />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {getCityOptions().map((cidade) => (
//                     <SelectItem
//                       key={cidade.value}
//                       value={cidade.value}
//                       className="hover:bg-green-100 focus:bg-green-100"
//                     >
//                       {cidade.label}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               {loadingCities && <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin" />}
//             </div>
//           )}
//         />
//         {errors.socios?.[socioIndex]?.cidadeNasc && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.cidadeNasc?.message}
//           </p>
//         )}
//       </div>

//       {/* Sexo */}
//       <div className="space-y-2">
//         <Label htmlFor={`sexo-${socioIndex}`}>Sexo</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.sexo`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`sexo-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.sexo.map((item) => (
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
//         {errors.socios?.[socioIndex]?.sexo && (
//           <p className="text-sm text-destructive">{errors.socios[socioIndex]?.sexo?.message}</p>
//         )}
//       </div>

//       {/* Raça/Cor */}
//       <div className="space-y-2">
//         <Label htmlFor={`racaCor-${socioIndex}`}>Raça/Cor</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.racaCor`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`racaCor-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.racaCor.map((item) => (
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
//         {errors.socios?.[socioIndex]?.racaCor && (
//           <p className="text-sm text-destructive">{errors.socios[socioIndex]?.racaCor?.message}</p>
//         )}
//       </div>

//       {/* Estado Civil */}
//       <div className="space-y-2">
//         <Label htmlFor={`estadoCivil-${socioIndex}`}>Estado Civil</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.estadoCivil`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`estadoCivil-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.estadoCivil.map((item) => (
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
//         {errors.socios?.[socioIndex]?.estadoCivil && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.estadoCivil?.message}
//           </p>
//         )}
//       </div>

//       {/* Grau de Instrução */}
//       <div className="space-y-2">
//         <Label htmlFor={`escolaridade-${socioIndex}`}>Grau de Instrução</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.escolaridade`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`escolaridade-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.grauInstrucao.map((item) => (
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
//         {errors.socios?.[socioIndex]?.escolaridade && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.escolaridade?.message}
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }
