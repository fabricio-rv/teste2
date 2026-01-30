import { Plus } from "lucide-react";
import type { Control } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { DependenteItem } from "./DependenteItem";
import type { ColaboradorFormData, DependenteFormData } from "./prolabore-schema";

interface DependentesProps {
  socioIndex: number;
  dependentes: DependenteFormData[];
  control: Control<{
    quantidadeDeColaboradores: number;
    socios: ColaboradorFormData[];
  }>;
  formatCPF: (value: string) => string;
  adicionarDependente: (index: number) => void;
  removerDependente: (socioIndex: number, dependenteIndex: number) => void;
}

export function Dependentes({
  socioIndex,
  dependentes,
  control,
  formatCPF,
  adicionarDependente,
  removerDependente,
}: DependentesProps) {
  return (
    <div className="space-y-4">
      {dependentes?.map((_, dependenteIndex) => (
        <DependenteItem
          //biome-ignore lint/suspicious/noArrayIndexKey: Não há ID único disponível /
          key={`dependente-${socioIndex}-${dependenteIndex}`}
          control={control}
          socioIndex={socioIndex}
          dependenteIndex={dependenteIndex}
          onRemove={() => removerDependente(socioIndex, dependenteIndex)}
          formatCPF={formatCPF}
        />
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={() => adicionarDependente(socioIndex)}
        className="gap-2"
      >
        <Plus className="h-4 w-4" />
        Adicionar Dependente
      </Button>
    </div>
  );
}
