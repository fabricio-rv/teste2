// import { Trash2 } from "lucide-react";
// import { type Control, Controller } from "react-hook-form";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import type { ColaboradorFormData } from "@/DTO/pro-labore/registrar-socio/registrar";
// import Checkbox from "@/utils/checkbox";
// import * as U from "@/utils/consts";

// interface DependenteItemProps {
//   control: Control<{
//     quantidadeDeColaboradores: number;
//     socios: ColaboradorFormData[];
//   }>;
//   socioIndex: number;
//   dependenteIndex: number;
//   onRemove: () => void;
//   formatCPF: (value: string) => string;
// }

// export function DependenteItem({
//   control,
//   socioIndex,
//   dependenteIndex,
//   onRemove,
//   formatCPF,
// }: DependenteItemProps) {
//   return (
//     <div className="border p-4 rounded-lg space-y-4">
//       <div className="flex items-center justify-between">
//         <h4 className="font-medium">Dependente {dependenteIndex + 1}</h4>
//         <Button variant="destructive" size="sm" onClick={onRemove}>
//           <Trash2 className="h-4 w-4" />
//           Remover
//         </Button>
//       </div>

//       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//         {/* Nome */}
//         <div className="space-y-2">
//           <Label>Nome completo</Label>
//           <Controller
//             control={control}
//             name={`socios.${socioIndex}.dependentes.${dependenteIndex}.nome`}
//             render={({ field }) => <Input placeholder="Nome completo" {...field} />}
//           />
//         </div>

//         {/* CPF */}
//         <div className="space-y-2">
//           <Label>CPF</Label>
//           <Controller
//             control={control}
//             name={`socios.${socioIndex}.dependentes.${dependenteIndex}.cpf`}
//             render={({ field }) => (
//               <Input
//                 placeholder="000.000.000-00"
//                 value={field.value ? formatCPF(field.value) : ""}
//                 onChange={(e) => {
//                   const value = e.target.value.replace(/\D/g, "");
//                   field.onChange(value);
//                 }}
//               />
//             )}
//           />
//         </div>

//         {/* Data de Nascimento */}
//         <div className="space-y-2">
//           <Label>Data de Nascimento</Label>
//           <Controller
//             control={control}
//             name={`socios.${socioIndex}.dependentes.${dependenteIndex}.dataNasc`}
//             render={({ field }) => (
//               <Input
//                 type="date"
//                 value={field.value ? field.value.toISOString().split("T")[0] : ""}
//                 onChange={(e) => {
//                   const date = e.target.value ? new Date(e.target.value) : new Date();
//                   field.onChange(date);
//                 }}
//                 className="w-full"
//               />
//             )}
//           />
//         </div>

//         {/* Parentesco */}
//         <div className="space-y-2">
//           <Label>Parentesco</Label>
//           <Controller
//             control={control}
//             name={`socios.${socioIndex}.dependentes.${dependenteIndex}.parentesco`}
//             render={({ field }) => (
//               <Select value={field.value} onValueChange={field.onChange}>
//                 <SelectTrigger>
//                   <SelectValue placeholder="Selecione" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {U.parentesco.map((item) => (
//                     <SelectItem
//                       key={item.value}
//                       value={item.value}
//                       className="hover:bg-green-100 focus:bg-green-100"
//                     >
//                       {item.label}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             )}
//           />
//         </div>

//         {/* Sexo */}
//         <div className="space-y-2">
//           <Label>Sexo</Label>
//           <Controller
//             control={control}
//             name={`socios.${socioIndex}.dependentes.${dependenteIndex}.sexo`}
//             render={({ field }) => (
//               <Select
//                 value={field.value?.toString()}
//                 onValueChange={(value) => field.onChange(parseInt(value, 10))}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Selecione" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {U.sexo.map((item) => (
//                     <SelectItem
//                       key={item.value}
//                       value={item.value.toString()}
//                       className="hover:bg-green-100 focus:bg-green-100"
//                     >
//                       {item.label}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             )}
//           />
//         </div>

//         {/* Estado Civil */}
//         <div className="space-y-2">
//           <Label>Estado Civil</Label>
//           <Controller
//             control={control}
//             name={`socios.${socioIndex}.dependentes.${dependenteIndex}.estadoCivil`}
//             render={({ field }) => (
//               <Select
//                 value={field.value?.toString()}
//                 onValueChange={(value) => field.onChange(parseInt(value, 10))}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Selecione" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {U.estadoCivil.map((item) => (
//                     <SelectItem
//                       key={item.value}
//                       value={item.value.toString()}
//                       className="hover:bg-green-100 focus:bg-green-100"
//                     >
//                       {item.label}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             )}
//           />
//         </div>

//         {/* Grau de Instrução */}
//         <div className="space-y-2">
//           <Label>Grau de Instrução</Label>
//           <Controller
//             control={control}
//             name={`socios.${socioIndex}.dependentes.${dependenteIndex}.escolaridade`}
//             render={({ field }) => (
//               <Select
//                 value={field.value?.toString()}
//                 onValueChange={(value) => field.onChange(parseInt(value, 10))}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Selecione" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {U.grauInstrucao.map((item) => (
//                     <SelectItem
//                       key={item.value}
//                       value={item.value.toString()}
//                       className="hover:bg-green-100 focus:bg-green-100"
//                     >
//                       {item.label}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             )}
//           />
//         </div>

//         {/* Forma de Controle do IR */}
//         <div className="space-y-2">
//           <Label>Forma de Controle do IR</Label>
//           <Controller
//             control={control}
//             name={`socios.${socioIndex}.dependentes.${dependenteIndex}.formaControleIR`}
//             render={({ field }) => (
//               <Select
//                 value={field.value?.toString()}
//                 onValueChange={(value) => field.onChange(parseInt(value, 10))}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Selecione" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {U.formaDeControleDoImpostoDeRenda.map((item) => (
//                     <SelectItem
//                       key={item.value}
//                       value={item.value.toString()}
//                       className="hover:bg-green-100 focus:bg-green-100"
//                     >
//                       {item.label}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             )}
//           />
//         </div>

//         {/* Fumante */}
//         <div className="space-y-2">
//           <Controller
//             control={control}
//             name={`socios.${socioIndex}.dependentes.${dependenteIndex}.fumante`}
//             render={({ field }) => (
//               <div className="flex items-center space-x-2">
//                 <Checkbox
//                   checked={field.value === 1}
//                   onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                 >
//                   <Label>Fumante?</Label>
//                 </Checkbox>
//               </div>
//             )}
//           />
//         </div>

//         {/* Consome Álcool */}
//         <div className="space-y-2">
//           <Controller
//             control={control}
//             name={`socios.${socioIndex}.dependentes.${dependenteIndex}.consomeAlcool`}
//             render={({ field }) => (
//               <div className="flex items-center space-x-2">
//                 <Checkbox
//                   checked={field.value === 1}
//                   onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                   variant="white"
//                 >
//                   <Label>Consome Álcool?</Label>
//                 </Checkbox>
//               </div>
//             )}
//           />
//         </div>
//       </div>
//     </div>
//   );
// }
