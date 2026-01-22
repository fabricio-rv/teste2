import { useState } from "react";
import { toast } from "sonner";
import { useSessionStore } from "@/store/session";
import { PixPaymentButton } from "./PixPaymentButton";
import { PixPaymentModal } from "./PixPaymentModal";
import { usePixPayment } from "./usePixPayment";

interface PixPlanButtonProps {
  planId: string;
  planName: string;
  amount: number;
  onSuccess?: () => void;
  className?: string;
}

export function PixPlanButton({
  planId,
  planName,
  amount,
  onSuccess,
  className,
}: PixPlanButtonProps) {
  const [showPixModal, setShowPixModal] = useState(false);
  const { session } = useSessionStore();
  const { pixState, criarCobrancaPix, verificarPagamento, copiarCodigoPix, limparEstado } =
    usePixPayment();

  const handlePagarComPix = async () => {
    if (!session) {
      toast.error("Você precisa estar logado para realizar o pagamento.");
      return;
    }

    try {
      await criarCobrancaPix(amount, planId, "plano");
      setShowPixModal(true);
    } catch (error) {
      console.error("Erro ao criar pagamento PIX:", error);
    }
  };

  const handleVerificarPagamento = async () => {
    if (!pixState.chargeId) {
      toast.error("ID da transação não encontrado.");
      return;
    }

    try {
      return await verificarPagamento(pixState.chargeId);

      //return await verificarPagamento(pixState.chargeId, pixState.correlationID);
    } catch (error) {
      console.error("Erro ao verificar pagamento:", error);
      throw error;
    }
  };

  const handlePagamentoSucesso = () => {
    toast.success(`Plano "${planName}" ativado com sucesso!`);
    limparEstado();

    if (onSuccess) {
      onSuccess();
    }
  };

  return (
    <>
      <PixPaymentButton
        onClick={handlePagarComPix}
        // isLoading={pixState.isLoading}
        amount={amount}
        className={className}
        size="xl"
      />

      <PixPaymentModal
        isOpen={showPixModal}
        onClose={() => setShowPixModal(false)}
        pixState={pixState}
        onCopyPix={copiarCodigoPix}
        onVerifyPayment={handleVerificarPagamento}
        onPaymentSuccess={handlePagamentoSucesso}
      />
    </>
  );
}
