import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const MONTHS = [
  { label: "Janeiro", value: 1 },
  { label: "Fevereiro", value: 2 },
  { label: "Março", value: 3 },
  { label: "Abril", value: 4 },
  { label: "Maio", value: 5 },
  { label: "Junho", value: 6 },
  { label: "Julho", value: 7 },
  { label: "Agosto", value: 8 },
  { label: "Setembro", value: 9 },
  { label: "Outubro", value: 10 },
  { label: "Novembro", value: 11 },
  { label: "Dezembro", value: 12 },
];

interface MonthModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedMonth: number;
  onSelectMonth: (month: number) => void;
}

export default function MonthModal({
  isOpen,
  onClose,
  selectedMonth,
  onSelectMonth,
}: MonthModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <div>
              <DialogTitle className="text-lg">Selecione o Mês</DialogTitle>
              <DialogDescription>Escolha o mês para geração do documento</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3 py-4">
          {MONTHS.map((month) => (
            <Button
              key={month.value}
              variant={selectedMonth === month.value ? "default" : "outline"}
              onClick={() => {
                onSelectMonth(month.value);
                onClose();
              }}
              className="h-12"
            >
              {month.label.substring(0, 3)}
            </Button>
          ))}
        </div>

        <div className="flex items-center justify-between border-t pt-4">
          <div className="text-sm">
            <p className="font-medium">Mês selecionado:</p>
            <p className="text-muted-foreground">
              {MONTHS.find((m) => m.value === selectedMonth)?.label || "Nenhum"}
            </p>
          </div>

          <Button
            variant="ghost"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
