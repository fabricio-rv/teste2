// import { Plus } from "lucide-react";
// import type { Control } from "react-hook-form";
// import { Button } from "@/components/ui/button";
// import type { DependenteFormData } from "@/DTO/pro-labore/registrar-socio/registrar";
// import { DependenteItem } from "./DependenteItem";
// import type { ColaboradorFormData } from "./prolabore-schema";

// interface DependentesProps {
//   socioIndex: number;
//   dependentes: DependenteFormData[];
//   control: Control<{
//     quantidadeDeColaboradores: number;
//     socios: ColaboradorFormData[];
//   }>;
//   formatCPF: (value: string) => string;
//   adicionarDependente: (index: number) => void;
//   removerDependente: (socioIndex: number, dependenteIndex: number) => void;
// }

// export function Dependentes({
//   socioIndex,
//   dependentes,
//   control,
//   formatCPF,
//   adicionarDependente,
//   removerDependente,
// }: DependentesProps) {
//   return (
//     <div className="space-y-4">
//       {dependentes?.map((dependente, dependenteIndex) => (
//         <DependenteItem
//           key={`dependente-${socioIndex}-${dependente.cpf}`}
//           control={control}
//           socioIndex={socioIndex}
//           dependenteIndex={dependenteIndex}
//           onRemove={() => removerDependente(socioIndex, dependenteIndex)}
//           formatCPF={formatCPF}
//         />
//       ))}

//       <Button
//         type="button"
//         variant="outline"
//         onClick={() => adicionarDependente(socioIndex)}
//         className="gap-2"
//       >
//         <Plus className="h-4 w-4" />
//         Adicionar Dependente
//       </Button>
//     </div>
//   );
// }
