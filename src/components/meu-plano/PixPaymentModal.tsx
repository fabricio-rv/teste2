import { AlertCircle, CheckCircle, Copy, RefreshCw } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { PixPaymentState } from "@/DTO/meu-plano/pix";

interface PixPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  pixState: PixPaymentState;
  onCopyPix: () => void;
  onVerifyPayment: () => Promise<string | undefined>;
}

export function PixPaymentModal({
  isOpen,
  onClose,
  pixState,
  onCopyPix,
  onVerifyPayment,
}: PixPaymentModalProps) {
  useEffect(() => {
    if (pixState.error && isOpen) {
      toast.error(pixState.error, {
        duration: 5000,
        icon: <AlertCircle className="h-4 w-4" />,
      });
    }
  }, [pixState.error, isOpen]);

  const handleVerifyPayment = async () => {
    try {
      await onVerifyPayment();
    } catch (error) {
      console.error("❌ Erro no pagamento com pix:", error);
      toast.error("Erro ao verificar pagamento. Tente novamente.");
    }
  };

  useEffect(() => {
    if (pixState.status === "COMPLETED") {
      const timer = setTimeout(() => {
        toast.success("Pagamento confirmado com sucesso!");
        onClose();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [pixState.status, onClose]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Pagamento PIX</span>
            {/* {getStatusBadge(pixState.status)} */}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="text-center">
            <h3 className="font-semibold text-lg mb-2">
              Valor: {formatCurrency(pixState.valorTotal)}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Escaneie o QR Code ou copie o código PIX
            </p>
          </div>

          {pixState.qrCodeImage && (
            <div className="flex justify-center">
              <div className="border-2 border-primary/20 rounded-lg p-4">
                <img
                  src={pixState.qrCodeImage}
                  alt="QR Code PIX"
                  className="w-64 h-64 object-contain"
                />
              </div>
            </div>
          )}

          {pixState.brCode && (
            <div className="space-y-2">
              <label htmlFor="pix-code-textarea" className="text-sm font-medium">
                Código PIX (Copia e Cola)
              </label>
              <div className="relative">
                <Textarea
                  id="pix-code-textarea"
                  value={pixState.brCode}
                  readOnly
                  className="pr-10 font-mono text-sm resize-none"
                  rows={3}
                />
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute right-2 top-2"
                  onClick={onCopyPix}
                  title="Copiar código"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <Button onClick={onCopyPix} variant="outline" className="w-full">
                <Copy className="mr-2 h-4 w-4" />
                Copiar Código
              </Button>
            </div>
          )}

          <div
            className={`rounded-lg border p-4 ${
              pixState.status === "COMPLETED"
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-blue-50 border-blue-200 text-blue-800"
            }`}
          >
            {pixState.status === "COMPLETED" ? (
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                <div>
                  <p className="font-medium">Pagamento confirmado!</p>
                  <p className="text-sm mt-1">Processando sua compra...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <RefreshCw className={`h-4 w-4 flex-shrink-0`} />
                  <p className="font-medium">Aguardando pagamento...</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleVerifyPayment}
              disabled={pixState.status === "COMPLETED"}
              className="flex-1"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Verificar Pagamento
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
