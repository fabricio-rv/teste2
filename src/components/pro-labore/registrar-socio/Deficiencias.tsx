// import { type Control, Controller } from "react-hook-form";
// import { Label } from "@/components/ui/label";
// import type { ColaboradorFormData } from "@/DTO/pro-labore/registrar-socio/registrar";
// import Checkbox from "@/utils/checkbox";

// interface DeficienciasProps {
//   control: Control<{
//     quantidadeDeColaboradores: number;
//     socios: ColaboradorFormData[];
//   }>;
//   socioIndex: number;
// }

// export function Deficiencias({ control, socioIndex }: DeficienciasProps) {
//   return (
//     <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//       <Controller
//         control={control}
//         name={`socios.${socioIndex}.defFisica`}
//         render={({ field }) => (
//           <div className="flex items-center space-x-2">
//             <Checkbox
//               checked={field.value === 1}
//               onChange={(checked) => field.onChange(checked ? 1 : 2)}
//             >
//               <Label htmlFor={`defFisica-${socioIndex}`}>Deficiência Física?</Label>
//             </Checkbox>
//           </div>
//         )}
//       />

//       <Controller
//         control={control}
//         name={`socios.${socioIndex}.defVisual`}
//         render={({ field }) => (
//           <div className="flex items-center space-x-2">
//             <Checkbox
//               checked={field.value === 1}
//               onChange={(checked) => field.onChange(checked ? 1 : 2)}
//             >
//               <Label htmlFor={`defVisual-${socioIndex}`}>Deficiência Visual?</Label>
//             </Checkbox>
//           </div>
//         )}
//       />

//       <Controller
//         control={control}
//         name={`socios.${socioIndex}.defAuditiva`}
//         render={({ field }) => (
//           <div className="flex items-center space-x-2">
//             <Checkbox
//               checked={field.value === 1}
//               onChange={(checked) => field.onChange(checked ? 1 : 2)}
//             >
//               <Label htmlFor={`defAuditiva-${socioIndex}`}>Deficiência Auditiva?</Label>
//             </Checkbox>
//           </div>
//         )}
//       />

//       <Controller
//         control={control}
//         name={`socios.${socioIndex}.defIntelectual`}
//         render={({ field }) => (
//           <div className="flex items-center space-x-2">
//             <Checkbox
//               checked={field.value === 1}
//               onChange={(checked) => field.onChange(checked ? 1 : 2)}
//             >
//               <Label htmlFor={`defIntelectual-${socioIndex}`}>Deficiência Intelectual?</Label>
//             </Checkbox>
//           </div>
//         )}
//       />

//       <Controller
//         control={control}
//         name={`socios.${socioIndex}.defPental`}
//         render={({ field }) => (
//           <div className="flex items-center space-x-2">
//             <Checkbox
//               checked={field.value === 1}
//               onChange={(checked) => field.onChange(checked ? 1 : 2)}
//             >
//               <Label htmlFor={`defPental-${socioIndex}`}>Deficiência Mental?</Label>
//             </Checkbox>
//           </div>
//         )}
//       />

//       <Controller
//         control={control}
//         name={`socios.${socioIndex}.defCota`}
//         render={({ field }) => (
//           <div className="flex items-center space-x-2">
//             <Checkbox
//               checked={field.value === 1}
//               onChange={(checked) => field.onChange(checked ? 1 : 2)}
//             >
//               <Label htmlFor={`defCota-${socioIndex}`}>PCD - Cotista?</Label>
//             </Checkbox>
//           </div>
//         )}
//       />

//       <Controller
//         control={control}
//         name={`socios.${socioIndex}.defReabilitado`}
//         render={({ field }) => (
//           <div className="flex items-center space-x-2">
//             <Checkbox
//               checked={field.value === 1}
//               onChange={(checked) => field.onChange(checked ? 1 : 2)}
//             >
//               <Label htmlFor={`defReabilitado-${socioIndex}`}>Deficiência Reabilitado?</Label>
//             </Checkbox>
//           </div>
//         )}
//       />
//     </div>
//   );
// }
