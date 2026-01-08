import { endOfMonth, endOfYear, startOfMonth, startOfYear } from "date-fns";
import { Calendar, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PeriodSelection = {
  title: "Todos" | "Anual" | "Mensal";
  period: {
    dataInicio: Date | null;
    dataFim: Date | null;
  };
};

interface FilterByPeriodProps {
  selectedPeriod: PeriodSelection;
  setSelectedPeriod: (period: PeriodSelection) => void;
  className?: string;
}

const getPeriods = (): PeriodSelection[] => {
  const today = new Date();

  return [
    {
      title: "Mensal",
      period: {
        dataInicio: startOfMonth(today),
        dataFim: endOfMonth(today),
      },
    },
    {
      title: "Anual",
      period: {
        dataInicio: startOfYear(today),
        dataFim: endOfYear(today),
      },
    },
    {
      title: "Todos",
      period: {
        dataInicio: null,
        dataFim: null,
      },
    },
  ];
};

export default function FilterByPeriod({
  selectedPeriod,
  setSelectedPeriod,
  className,
}: FilterByPeriodProps) {
  const periods = getPeriods();

  const formatDateDisplay = (date: Date) => {
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatPeriodDisplay = () => {
    if (selectedPeriod.title === "Todos") {
      return "Todos os períodos";
    }

    if (selectedPeriod.period.dataInicio && selectedPeriod.period.dataFim) {
      return `${formatDateDisplay(selectedPeriod.period.dataInicio)} - ${formatDateDisplay(selectedPeriod.period.dataFim)}`;
    }

    return selectedPeriod.title;
  };

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">Período</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {periods.map((period) => (
          <Button
            key={period.title}
            type="button"
            variant={selectedPeriod.title === period.title ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedPeriod(period)}
            className={cn(
              "min-w-[100px] transition-all duration-200",
              selectedPeriod.title === period.title && "shadow-md",
            )}
          >
            {period.title}
          </Button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 p-3 border rounded-lg bg-muted/30">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Período selecionado:</span>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="font-medium text-foreground">
            {selectedPeriod.title}
          </Badge>

          {selectedPeriod.title !== "Todos" && (
            <span className="text-xs text-muted-foreground hidden sm:inline">
              ({formatPeriodDisplay()})
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
