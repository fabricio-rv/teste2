import { useState } from "react";
import { toast } from "sonner";
import { useSessionStore } from "@/store/session";
import { PixPaymentButton } from "./PixPaymentButton";
import { PixPaymentModal } from "./PixPaymentModal";
import { usePixPayment } from "./usePixPayment";

interface PixPlanButtonProps {
  planId: number;
  planName: string;
  amount: number;
  onSuccess?: () => void;
  className?: string;
  customerId?: string;
  priceId: number;
}

export function PixPlanButton({
  planId,
  amount,
  className,
  customerId,
  priceId,
}: PixPlanButtonProps) {
  const [showPixModal, setShowPixModal] = useState(false);
  const { session } = useSessionStore();
  const { pixState, criarCobrancaPix, verificarPagamento, copiarCodigoPix } = usePixPayment();

  const handlePagarComPix = async () => {
    if (!session) {
      toast.error("Você precisa estar logado para realizar o pagamento.");
      return;
    }

    try {
      await criarCobrancaPix(amount, planId, priceId, customerId, "plano");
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
    } catch (error) {
      console.error("Erro ao verificar pagamento:", error);
      throw error;
    }
  };

  return (
    <>
      <PixPaymentButton
        onClick={handlePagarComPix}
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
      />
    </>
  );
}
