import { AlertCircle, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
//import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { PixPaymentState } from "@/DTO/meu-plano/pix";

interface PixPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  pixState: PixPaymentState;
  onCopyPix: () => void;
  onVerifyPayment: () => Promise<void>;
  onPaymentSuccess?: () => void;
}

export function PixPaymentModal({
  isOpen,
  onClose,
  pixState,
  onCopyPix,
  onVerifyPayment,
  onPaymentSuccess,
}: PixPaymentModalProps) {
  const [isVerifying, _setIsVerifying] = useState(false);
  //  const [isPolling, setIsPolling] = useState(false);

  // Mostrar toast de erro se houver
  useEffect(() => {
    if (pixState.error && isOpen) {
      toast.error(pixState.error, {
        duration: 5000,
        icon: <AlertCircle className="h-4 w-4" />,
      });
    }
  }, [pixState.error, isOpen]);

  // const handleVerifyPayment = async () => {
  //   setIsVerifying(true);
  //   try {
  //     await onVerifyPayment();
  //   } catch (error) {
  //     console.error("❌ Erro no pagamento com pix:", error);
  //     toast.error("Erro ao verificar pagamento. Tente novamente.");
  //   } finally {
  //     setIsVerifying(false);
  //   }
  // };

  // Polling automático a cada 10 segundos
  useEffect(() => {
    if (!isOpen || !pixState.chargeId || pixState.status === "COMPLETED") {
      return;
    }

    const interval = setInterval(async () => {
      if (!isVerifying) {
        //setIsPolling(true);
        try {
          await onVerifyPayment();
        } catch (error) {
          console.error("Erro no polling:", error);
        } finally {
          // setIsPolling(false);
        }
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [isOpen, pixState.chargeId, pixState.status, onVerifyPayment, isVerifying]);

  useEffect(() => {
    if (pixState.status === "COMPLETED" && onPaymentSuccess) {
      const timer = setTimeout(() => {
        toast.success("Pagamento confirmado com sucesso!");
        onPaymentSuccess();
        onClose();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [pixState.status, onPaymentSuccess, onClose]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  // const getStatusBadge = (status?: string) => {
  //   switch (status) {
  //     case "ACTIVE":
  //       return (
  //         <Badge variant="warning" className="animate-pulse">
  //           Aguardando
  //         </Badge>
  //       );
  //     case "COMPLETED":
  //       return (
  //         <Badge variant="success" className="bg-green-500">
  //           Pago
  //         </Badge>
  //       );
  //     case "EXPIRED":
  //       return <Badge variant="destructive">Expirado</Badge>;
  //     default:
  //       return <Badge variant="outline">{status || "Desconhecido"}</Badge>;
  //   }
  // };

  //   const handleCopyClick = () => {
  //     onCopyPix();
  //     toast.success("Código PIX copiado!", {
  //       duration: 2000,
  //     });
  //   };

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

          {/* QR Code */}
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

          {/* Código PIX Copia e Cola */}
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

          {/* Status e Verificação */}
          {/* <div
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
                  <RefreshCw
                    className={`h-4 w-4 ${isPolling ? "animate-spin" : ""} flex-shrink-0`}
                  />
                  <p className="font-medium">Aguardando pagamento...</p>
                </div>
                <p className="text-sm">
                  {isPolling
                    ? "Verificando automaticamente..."
                    : "O sistema verificará automaticamente quando o pagamento for confirmado."}
                </p>
              </div>
            )}
          </div> */}

          {/* <div className="flex gap-3">
            <Button
              onClick={handleVerifyPayment}
              disabled={isVerifying || pixState.status === "COMPLETED"}
              className="flex-1"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verificando...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Verificar Pagamento
                </>
              )}
            </Button>

            <Button variant="outline" onClick={onClose} disabled={isVerifying}>
              Fechar
            </Button>
          </div> */}
        </div>
      </DialogContent>
    </Dialog>
  );
}
