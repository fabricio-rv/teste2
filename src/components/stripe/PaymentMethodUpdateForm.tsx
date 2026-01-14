import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import type { StripeError as StripeErrorType } from "@stripe/stripe-js";
import { CreditCard, Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface PaymentMethodUpdateFormProps {
  clientSecret: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => Promise<void>;
  customerName?: string;
  customerEmail?: string;
}

export function PaymentMethodUpdateForm({
  clientSecret,
  isOpen,
  onClose,
  onSuccess,
  customerEmail = "",
}: PaymentMethodUpdateFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      toast.error("Sistema de pagamento não disponível");
      return;
    }

    setIsLoading(true);

    try {
      const cardElement = elements.getElement(CardElement);

      if (!cardElement) {
        throw new Error("Elemento do cartão não encontrado");
      }

      const { error, setupIntent } = await stripe.confirmCardSetup(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            email: customerEmail,
          },
        },
      });

      if (error) {
        handleStripeError(error);
        return;
      }

      if (setupIntent.status === "succeeded") {
        toast.success("Cartão atualizado com sucesso!");
        await onSuccess();
        onClose();
      } else {
        toast.error("Falha ao atualizar o cartão");
      }
    } catch (error) {
      console.error("Erro ao atualizar cartão:", error);
      toast.error("Erro ao processar o cartão. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStripeError = (error: StripeErrorType) => {
    if (error.type === "validation_error") {
      toast.error("Dados do cartão inválidos. Verifique e tente novamente.");
    } else if (error.type === "card_error") {
      const messages: Record<string, string> = {
        card_declined: "Cartão recusado. Entre em contato com seu banco.",
        expired_card: "Cartão expirado. Use outro cartão.",
        insufficient_funds: "Saldo insuficiente.",
        incorrect_cvc: "Código de segurança incorreto.",
        incorrect_number: "Número do cartão incorreto.",
        invalid_cvc: "Código de segurança inválido.",
        invalid_expiry_month: "Mês de expiração inválido.",
        invalid_expiry_year: "Ano de expiração inválido.",
        invalid_number: "Número do cartão inválido.",
        invalid_expiry_date: "Data de expiração inválida.",
        processing_error: "Erro ao processar o pagamento. Tente novamente.",
      };

      toast.error(
        messages[error.code || ""] || `Erro no cartão: ${error.message || "Erro desconhecido"}`,
      );
    } else if (error.type === "api_error" || error.type === "api_connection_error") {
      toast.error("Erro de conexão com o serviço de pagamento. Tente novamente.");
    } else if (error.type === "invalid_request_error") {
      toast.error("Requisição inválida. Verifique os dados e tente novamente.");
    } else if (error.type === "authentication_error") {
      toast.error("Erro de autenticação. Entre em contato com o suporte.");
    } else if (error.type === "rate_limit_error") {
      toast.error("Muitas tentativas. Aguarde alguns instantes e tente novamente.");
    } else {
      toast.error(`Erro: ${error.message || "Erro desconhecido no processamento do cartão"}`);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: "16px",
        color: "#1A1A1A",
        fontFamily: '"Inter", "Helvetica Neue", Arial, sans-serif',
        fontWeight: 500,
        "::placeholder": {
          color: "#9CA3AF",
        },
        iconColor: "#2563eb",
        letterSpacing: "0.4px",
      },
      empty: {
        color: "#1A1A1A",
      },
      invalid: {
        color: "#dc2626",
        iconColor: "#dc2626",
      },
    },
    hidePostalCode: true,
  };

  const acceptedCardBrands = ["Visa", "Mastercard", "Elo", "Amex"];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <CreditCard className="h-5 w-5" />
            Atualizar Método de Pagamento
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {acceptedCardBrands.map((brand) => (
              <span
                key={brand}
                className="text-xs font-semibold uppercase px-3 py-1.5 rounded-md bg-muted text-muted-foreground"
              >
                {brand}
              </span>
            ))}
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-foreground" id="card-details-label">
              Detalhes do cartão
            </legend>
            <div className="border rounded-lg p-4 bg-white">
              <CardElement options={cardElementOptions} />
            </div>
          </fieldset>

          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
            <span>
              Seus dados são criptografados e processados de forma segura pelo Stripe. Nós não
              armazenamos informações do seu cartão.
            </span>
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={!stripe || isLoading} className="flex-1">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                "Salvar Cartão"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
