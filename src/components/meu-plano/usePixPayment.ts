import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { PixPaymentState } from "@/DTO/meu-plano/pix";
import { CheckPixService } from "@/services/api/plano/checkPixService";
import {
  type PixRequest,
  PixSubscriptionService,
} from "@/services/api/plano/PixSubscriptionService";
import { httpClientInstance } from "@/services/httpClientInstance";

export function usePixPayment(initialState?: Partial<PixPaymentState>) {
  const [pixState, setPixState] = useState<PixPaymentState>({
    isLoading: false,
    valorTotal: 0,
    transactionId: "",
    ...initialState,
  });

  const pixService = new PixSubscriptionService(httpClientInstance);
  const checkPixService = new CheckPixService(httpClientInstance);

  const criarCobrancaPix = useCallback(
    async (
      valor: number,
      planId: number,
      priceId: number,
      customerId?: string,
      tipoPagamento: "plano" | "conveniencia" | "outro" = "plano",
    ) => {
      setPixState((prev) => ({ ...prev, isLoading: true, error: undefined }));

      try {
        const request: PixRequest = {
          valor,
          priceId: priceId,
          planId: planId,
          customerId: customerId,
        };

        const response = await pixService.exec(request);

        if (!response.pixCopiaECola || !response.qrCodeImageUrl) {
          throw new Error("Resposta do servidor não contém QR Code ou código PIX");
        }

        const newState: PixPaymentState = {
          chargeId: response.correlationId,
          //  correlationID: response.data.correlationID,
          qrCodeImage: response.qrCodeImageUrl,
          transactionId: response.transactionId,
          brCode: response.pixCopiaECola,
          status: response.status,
          valorTotal: valor,
          isLoading: false,
        };

        setPixState(newState);

        localStorage.setItem(
          "pixPayment",
          JSON.stringify({
            ...newState,
            planId,
            tipoPagamento,
          }),
        );

        toast.success("QR Code PIX gerado com sucesso!");
        return newState;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Erro ao gerar PIX";
        setPixState((prev) => ({ ...prev, isLoading: false, error: errorMessage }));
        toast.error(errorMessage);
        throw error;
      }
    },
    [pixService.exec],
  );

  const verificarPagamento = useCallback(
    async (chargeId: string) => {
      if (!chargeId) {
        toast.error("ID da cobrança não encontrado.");
        throw new Error("Charge ID não encontrado");
      }

      setPixState((prev) => ({ ...prev, isLoading: true }));

      try {
        const response = await checkPixService.exec(pixState.transactionId);
        let isCompleted = "";
        if (response.pagamentoConfirmado) {
          isCompleted = "COMPLETED";
        } else {
          toast.error(
            "Pagamento não confirmado, realize o pagamento e tente novamente a confirmação",
          );
        }
        setPixState((prev) => ({
          ...prev,
          status: isCompleted,
          isLoading: false,
        }));
        if (isCompleted) {
          toast.success("Pagamento confirmado com sucesso!");
        }
        return isCompleted;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Erro ao verificar pagamento";
        setPixState((prev) => ({ ...prev, isLoading: false, error: errorMessage }));
        throw error;
      }
    },
    [checkPixService.exec, pixState.transactionId],
  );

  const copiarCodigoPix = useCallback(() => {
    if (!pixState.brCode) {
      toast.error("Nenhum código PIX disponível para copiar");
      return false;
    }

    navigator.clipboard
      .writeText(pixState.brCode)
      .then(() => {
        return true;
      })
      .catch((err) => {
        console.error("Erro ao copiar:", err);
        return false;
      });
  }, [pixState.brCode]);

  const limparEstado = useCallback(() => {
    setPixState({
      isLoading: false,
      valorTotal: 0,
      transactionId: "",
    });
    localStorage.removeItem("pixPayment");
  }, []);

  useEffect(() => {
    const savedState = localStorage.getItem("pixPayment");
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setPixState((prev) => ({
          ...prev,
          ...parsed,
          isLoading: false,
        }));
      } catch (error) {
        console.error("Erro ao restaurar estado do PIX:", error);
      }
    }
  }, []);

  return {
    pixState,
    criarCobrancaPix,
    verificarPagamento,
    copiarCodigoPix,
    limparEstado,
  };
}
