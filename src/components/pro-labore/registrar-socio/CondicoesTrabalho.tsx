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
// import type {
//   ColaboradorFormData,
//   ProlaboreFormData,
// } from "@/DTO/pro-labore/registrar-socio/registrar";
// import Checkbox from "@/utils/checkbox";
// import * as U from "@/utils/consts";

// interface CondicoesTrabalhoProps {
//   control: Control<{
//     quantidadeDeColaboradores: number;
//     socios: ColaboradorFormData[];
//   }>;
//   socioIndex: number;
//   errors: FieldErrors<ProlaboreFormData>;
// }

// export function CondicoesTrabalho({ control, socioIndex, errors }: CondicoesTrabalhoProps) {
//   return (
//     <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//       {/* Já Exposto? */}
//       <Controller
//         control={control}
//         name={`socios.${socioIndex}.jaExposto`}
//         render={({ field }) => (
//           <div className="flex items-center space-x-2">
//             <Checkbox
//               checked={field.value === 1}
//               onChange={(checked) => field.onChange(checked ? 1 : 2)}
//             >
//               <Label htmlFor={`jaExposto-${socioIndex}`}>Já Exposto?</Label>
//             </Checkbox>
//           </div>
//         )}
//       />

//       {/* Agente Nocivo */}
//       <div className="space-y-2">
//         <Label htmlFor={`agenteNocivo-${socioIndex}`}>Agente Nocivo</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.agenteNocivo`}
//           render={({ field }) => (
//             <Select value={field.value} onValueChange={field.onChange}>
//               <SelectTrigger id={`agenteNocivo-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.agenteNocivo.map((item) => (
//                   <SelectItem
//                     key={item.value}
//                     value={item.value}
//                     className="hover:bg-green-100 focus:bg-green-100"
//                   >
//                     {item.label}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           )}
//         />
//         {errors.socios?.[socioIndex]?.agenteNocivo && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.agenteNocivo?.message}
//           </p>
//         )}
//       </div>

//       {/* Nome da Mãe */}
//       <div className="space-y-2">
//         <Label htmlFor={`nomeMae-${socioIndex}`}>Nome da Mãe</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.nomeMae`}
//           render={({ field }) => (
//             <Input id={`nomeMae-${socioIndex}`} placeholder="Nome completo da mãe" {...field} />
//           )}
//         />
//         {errors.socios?.[socioIndex]?.nomeMae && (
//           <p className="text-sm text-destructive">{errors.socios[socioIndex]?.nomeMae?.message}</p>
//         )}
//       </div>
//     </div>
//   );
// }
