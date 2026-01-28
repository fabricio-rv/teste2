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

// interface DadosTrabalhistasProps {
//   control: Control<{
//     quantidadeDeColaboradores: number;
//     socios: ColaboradorFormData[];
//   }>;
//   socioIndex: number;
//   errors: FieldErrors<ProlaboreFormData>;
//   formatCurrency: (value: string) => string;
// }

// export function DadosTrabalhistas({
//   control,
//   socioIndex,
//   errors,
//   formatCurrency,
// }: DadosTrabalhistasProps) {
//   return (
//     <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//       {/* Optante FGTS */}
//       <Controller
//         control={control}
//         name={`socios.${socioIndex}.optanteFGTS`}
//         render={({ field }) => (
//           <div className="flex items-center space-x-2">
//             <Checkbox
//               checked={field.value === 1}
//               onChange={(checked) => field.onChange(checked ? 1 : 2)}
//             >
//               <Label htmlFor={`optanteFGTS-${socioIndex}`}>Optante do FGTS?</Label>
//             </Checkbox>
//           </div>
//         )}
//       />

//       {/* Tipo de Contrato */}
//       <div className="space-y-2">
//         <Label htmlFor={`tipoContrato-${socioIndex}`}>Tipo de Contrato</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.tipoContrato`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`tipoContrato-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.categoriasTrabalhadores.map((item) => (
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
//         {errors.socios?.[socioIndex]?.tipoContrato && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.tipoContrato?.message}
//           </p>
//         )}
//       </div>

//       {/* Tipo de Vínculo */}
//       <div className="space-y-2">
//         <Label htmlFor={`tipoVinculo-${socioIndex}`}>Tipo de Vínculo</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.tipoVinculo`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`tipoVinculo-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.vinculosEmpregaticios.map((item) => (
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
//         {errors.socios?.[socioIndex]?.tipoVinculo && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.tipoVinculo?.message}
//           </p>
//         )}
//       </div>

//       {/* Categoria de Contrato */}
//       <div className="space-y-2">
//         <Label htmlFor={`categoriaContrato-${socioIndex}`}>Categoria de Contrato</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.categoriaContrato`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`categoriaContrato-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.categoriasTrabalhadores.map((item) => (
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
//         {errors.socios?.[socioIndex]?.categoriaContrato && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.categoriaContrato?.message}
//           </p>
//         )}
//       </div>

//       {/* Categoria eSocial */}
//       <div className="space-y-2">
//         <Label htmlFor={`categoriaESocial-${socioIndex}`}>Categoria eSocial</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.categoriaESocial`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`categoriaESocial-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.categoriasESocial.map((item) => (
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
//         {errors.socios?.[socioIndex]?.categoriaESocial && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.categoriaESocial?.message}
//           </p>
//         )}
//       </div>

//       {/* Tipo de Salário */}
//       <div className="space-y-2">
//         <Label htmlFor={`tipoSalario-${socioIndex}`}>Tipo de Salário</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.tipoSalario`}
//           render={({ field }) => (
//             <Select
//               value={field.value?.toString()}
//               onValueChange={(value) => field.onChange(parseInt(value, 10))}
//             >
//               <SelectTrigger id={`tipoSalario-${socioIndex}`}>
//                 <SelectValue placeholder="Selecione" />
//               </SelectTrigger>
//               <SelectContent>
//                 {U.tipoDeSalario.map((item) => (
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
//         {errors.socios?.[socioIndex]?.tipoSalario && (
//           <p className="text-sm text-destructive">
//             {errors.socios[socioIndex]?.tipoSalario?.message}
//           </p>
//         )}
//       </div>

//       {/* Salário */}
//       <div className="space-y-2">
//         <Label htmlFor={`salario-${socioIndex}`}>Salário (R$)</Label>
//         <Controller
//           control={control}
//           name={`socios.${socioIndex}.salario`}
//           render={({ field }) => (
//             <Input
//               id={`salario-${socioIndex}`}
//               placeholder="0,00"
//               value={formatCurrency(field.value?.toString() || "0")}
//               onChange={(e) => {
//                 const value = e.target.value.replace(/\D/g, "");
//                 field.onChange(parseFloat(value) / 100);
//               }}
//             />
//           )}
//         />
//         {errors.socios?.[socioIndex]?.salario && (
//           <p className="text-sm text-destructive">{errors.socios[socioIndex]?.salario?.message}</p>
//         )}
//       </div>
//     </div>
//   );
// }
