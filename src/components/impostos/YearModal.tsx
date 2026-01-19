import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface YearModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedYear: number;
  onSelectYear: (year: number) => void;
}

export default function YearModal({ isOpen, onClose, selectedYear, onSelectYear }: YearModalProps) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 9 }, (_, i) => currentYear - i);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <div>
              <DialogTitle className="text-lg">Selecione o Ano</DialogTitle>
              <DialogDescription>Escolha o ano para geração do documento</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3 py-4">
          {years.map((year) => {
            const isCurrentYear = year === currentYear;

            return (
              <Button
                key={year}
                variant={selectedYear === year ? "default" : "outline"}
                onClick={() => {
                  onSelectYear(year);
                  onClose();
                }}
                className="h-12 relative"
              >
                {year}
                {isCurrentYear && selectedYear !== year && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-primary"></span>
                )}
              </Button>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t pt-4">
          <div className="text-sm">
            <p className="font-medium">Ano selecionado:</p>
            <p className="text-lg font-bold text-primary">{selectedYear}</p>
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
