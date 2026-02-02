import { FileText } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PeriodoCalculoAutomaticoSevice } from "@/services/api/pro-labore/PeriodoCalculoAutomaticoSevice";
import { httpClientInstance } from "@/services/httpClientInstance";
import Checkbox from "@/utils/checkbox";

export type DocumentoType = "envelope" | "relacao" | "relatorio";

export function ModalAutomatico({
  open,
  onOpenChange,
  idEmpresa,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  idEmpresa: number | undefined;
}) {
  const [consentimentoAceito, setConsentimentoAceito] = useState(false);
  const [loading, setLoading] = useState(false);
  const [diaGeracao, setDiaGeracao] = useState("5");
  const [errors, setErrors] = useState<{ diaGeracao?: string }>({});
  const calculoAutomatico = new PeriodoCalculoAutomaticoSevice(httpClientInstance);

  const validarDiaGeracao = (dia: string) => {
    const numero = parseInt(dia, 10);
    if (!dia || dia.trim() === "") {
      setErrors((prev) => ({ ...prev, diaGeracao: "Dia da geração é obrigatório" }));
      return false;
    }
    if (numero < 1 || numero > 28 || Number.isNaN(numero)) {
      setErrors((prev) => ({ ...prev, diaGeracao: "Dia deve ser entre 1 e 28" }));
      return false;
    }
    setErrors((prev) => ({ ...prev, diaGeracao: undefined }));
    return true;
  };

  const handleAtivarAutomacao = async () => {
    if (!consentimentoAceito) {
      toast.error("Você deve aceitar o termo de consentimento para ativar a automação.");
      return;
    }

    if (!validarDiaGeracao(diaGeracao)) {
      return;
    }

    setLoading(true);

    try {
      if (idEmpresa == null) {
        toast.error("ID da empresa não informado.");
        return;
      }

      const dia = Number(diaGeracao);
      const automacao = await calculoAutomatico.exec(idEmpresa, dia);
      if (automacao) {
        toast.success("Geração automática do seu pró-labore ativada com sucesso!");
        onOpenChange(false);
      } else {
        toast.error("Erro ao ativar a automação. Tente novamente.");
      }
    } catch (error) {
      console.error("Erro ao ativar automação:", error);
      toast.error("Não foi possível ativar a automação. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const isAtivarHabilitado = consentimentoAceito && diaGeracao && !errors.diaGeracao && !loading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-green-100">
              <FileText className="h-5 w-5 text-green-600" />
            </div>
            <span>Configurar Modo Automático</span>
          </DialogTitle>
          <DialogDescription>
            Configure o agendamento automático para geração mensal do pró-labore
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label htmlFor="diaGeracao" className="text-base font-medium">
              Dia da Geração Mensal
            </Label>
            <div className="space-y-2">
              <Input
                id="diaGeracao"
                type="number"
                min="1"
                max="28"
                value={diaGeracao}
                onChange={(e) => {
                  setDiaGeracao(e.target.value);
                  validarDiaGeracao(e.target.value);
                }}
                placeholder="Digite o dia (1-28)"
                className={`h-12 ${errors.diaGeracao ? "border-red-500" : ""}`}
                disabled={loading}
              />
              {errors.diaGeracao && <p className="text-sm text-red-500">{errors.diaGeracao}</p>}
              <p className="text-sm text-muted-foreground">
                O sistema gerará automaticamente no dia selecionado de cada mês
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-medium">Termo de Consentimento</Label>
            <div className="border rounded-lg p-4 bg-muted/30 max-h-48 overflow-y-auto">
              <div className="space-y-3 text-sm">
                <p className="text-justify">
                  "Declaro que concordo e autorizo o sistema a gerar meu pró-labore mensalmente, de
                  forma automática, no valor e dia configurados acima. Entendo que sou responsável
                  por acessar as configurações para alterar o valor, pausar ou cancelar esta
                  automação a qualquer momento. Caso contrário, a geração continuará ocorrendo todos
                  os meses."
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3 pt-3">
              <Checkbox
                checked={consentimentoAceito}
                onChange={(checked) => setConsentimentoAceito(checked as boolean)}
              />
              <div className="space-y-1">
                <Label htmlFor="consentimento" className="font-medium cursor-pointer">
                  Aceito os termos de consentimento
                </Label>
                <p className="text-sm text-muted-foreground">
                  É necessário aceitar os termos para ativar a automação
                </p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button onClick={handleAtivarAutomacao} disabled={!isAtivarHabilitado} className="flex-1">
            {loading ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Ativando...
              </>
            ) : (
              <>Ativar Automação</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
