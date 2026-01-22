import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import type {
  ConfirmCardPaymentData,
  StripeCardElement,
  StripeCardElementOptions,
} from "@stripe/stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Lock } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EphemeralkeyService } from "@/services/api/plano/ephemeralkeyService";
import { EstadoRegistroService } from "@/services/api/plano/estadoRegistroService";
import { ReativarAssinaturaService } from "@/services/api/plano/reativarAssinaturaService";
import { httpClientInstance } from "@/services/httpClientInstance";
import { useSessionStore } from "@/store/session";
import { ProcessandoPagamento } from "../features/register/confirmacaoPagamento";

const stripeKey = import.meta.env.VITE_PUBLIC_STRIPE_TOKEN_CLIENT;
const stripePromise = loadStripe(stripeKey);

interface ReactivatePaymentProps {
  planInfo: {
    nome: string;
    valor: string;
    priceStripeId: string;
    planoId: number;
    priceId: number;
  };
  customerIdStripe?: string;
  onSuccess: () => void;
  onClose: () => void;
}

interface StripePaymentIntentResponse {
  sucesso: boolean;
  clientSecret?: string;
  ephemeralKey?: string;
  error?: string;
  mensagem?: string;
}

interface BillingDetails {
  name?: string;
  email?: string;
}

function ReactivatePaymentContent({
  planInfo,
  customerIdStripe,
  onSuccess,
  onClose,
}: ReactivatePaymentProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success" | "error">(
    "idle",
  );
  const stripe = useStripe();
  const elements = useElements();
  const cardElementRef = useRef<StripeCardElement | null>(null);
  const { session } = useSessionStore();

  const reativarAssinaturaService = new ReativarAssinaturaService(httpClientInstance);
  const ephemeralkeyService = new EphemeralkeyService(httpClientInstance);
  const estadoRegistroService = new EstadoRegistroService(httpClientInstance);

  const cardElementOptions = useMemo<StripeCardElementOptions>(
    () => ({
      style: {
        base: {
          fontSize: "16px",
          color: "#1A1A1A",
          fontFamily: '"Montserrat", "Inter", "Helvetica Neue", Arial, sans-serif',
          fontWeight: 500,
          "::placeholder": {
            color: "#9CA3AF",
          },
          iconColor: "#1DC18B",
          letterSpacing: "0.4px",
        },
        empty: {
          color: "#1A1A1A",
        },
        invalid: {
          color: "#D93025",
          iconColor: "#D93025",
        },
      },
      hidePostalCode: true,
    }),
    [],
  );

  const acceptedCardBrands = ["Visa", "Mastercard", "Elo", "Amex"];

  const createEphemeralKey = async (customerId: string) => {
    try {
      const response = await ephemeralkeyService.exec(customerId);
      return response;
    } catch (error) {
      console.error("Erro ao criar ephemeral key:", error);
      return null;
    }
  };

  const createReactivationPaymentIntent = async (data: {
    priceStripeId: string;
    costumerStripeId: string;
    planoId: number;
    priceId: number;
    paymentMethod: string;
    setup_future_usage: string;
  }) => {
    try {
      const response = await reativarAssinaturaService.exec(data);
      return response.data;
    } catch (error) {
      console.error("Erro no reactivate checkout:", error);
      throw error;
    }
  };

  const updateRegistrationStatus = async (status: number) => {
    try {
      const response = await estadoRegistroService.exec(status);
      return response.data;
    } catch (error) {
      console.error("Erro ao atualizar estado:", error);
      throw error;
    }
  };

  const createPaymentIntentOnServer = async (
    customerStripeId: string,
  ): Promise<StripePaymentIntentResponse> => {
    try {
      if (!customerStripeId || !customerStripeId.startsWith("cus_")) {
        throw new Error(`Customer ID inválido: ${customerStripeId}`);
      }

      const requestData = {
        priceStripeId: planInfo.priceStripeId,
        costumerStripeId: customerStripeId,
        planoId: planInfo.planoId,
        priceId: planInfo.priceId,
        paymentMethod: "card",
        setup_future_usage: "on_session",
      };

      const checkoutResponse = await createReactivationPaymentIntent(requestData);
      const clientSecret = checkoutResponse;

      let ephemeralKeyResponse: unknown;
      try {
        ephemeralKeyResponse = await createEphemeralKey(customerStripeId);
      } catch (ephemeralError) {
        console.warn("⚠️ Erro ao criar Ephemeral Key:", ephemeralError);
      }

      return {
        sucesso: true,
        ephemeralKey: ephemeralKeyResponse ? clientSecret : clientSecret,
      } as StripePaymentIntentResponse;
    } catch (error) {
      console.error("❌ STRIPE API CALL FAILED:", error);
      throw error;
    }
  };

  const handlePayment = async () => {
    if (!stripe || !elements) {
      toast.error("Sistema de pagamento não disponível");
      return;
    }

    const cardElement = cardElementRef.current || elements.getElement(CardElement);

    if (!cardElement) {
      toast.error("Preencha os dados do cartão");
      return;
    }

    if (!customerIdStripe) {
      toast.error("Erro na identificação do cliente");
      return;
    }

    setIsLoading(true);
    setPaymentStatus("processing");

    try {
      const paymentIntentResult = await createPaymentIntentOnServer(customerIdStripe);

      if (!paymentIntentResult?.ephemeralKey) {
        throw new Error("Erro ao inicializar o pagamento");
      }

      const billingDetails: BillingDetails = {};

      if (session?.nome) {
        billingDetails.name = session.nome;
      }

      if (session?.email) {
        billingDetails.email = session.email;
      }

      const paymentMethodOptions: ConfirmCardPaymentData = {
        payment_method: {
          card: cardElement,
          ...(Object.keys(billingDetails).length > 0 && { billing_details: billingDetails }),
        },
      };

      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
        paymentIntentResult.ephemeralKey,
        paymentMethodOptions,
      );

      if (stripeError) {
        throw new Error(stripeError.message);
      }

      if (paymentIntent?.status === "succeeded") {
        try {
          const statusUpdated = await updateRegistrationStatus(99);

          if (statusUpdated) {
            toast.success("Pagamento realizado com sucesso! Sua assinatura foi reativada.");
            setPaymentStatus("success");

            setTimeout(() => {
              onSuccess();
              onClose();
            }, 2000);
          } else {
            toast.warning(
              "Pagamento realizado, mas houve um erro na atualização do status. Entre em contato com o suporte.",
            );
            setPaymentStatus("success");

            setTimeout(() => {
              onSuccess();
              onClose();
            }, 2000);
          }
        } catch (updateError) {
          console.error("Erro ao atualizar estado:", updateError);
          toast.warning(
            "Pagamento realizado, mas houve um erro na atualização. Entre em contato com o suporte.",
          );
          setPaymentStatus("success");

          setTimeout(() => {
            onSuccess();
            onClose();
          }, 2000);
        }

        return;
      }

      throw new Error(`Pagamento não foi processado. Status: ${paymentIntent?.status}`);
    } catch (error) {
      console.error("❌ Erro no pagamento:", error);

      if (error instanceof Error) {
        if (error.message.includes("network") || error.message.includes("Network")) {
          toast.error("Problema de conexão. Verifique sua internet e tente novamente.");
        } else if (error.message.includes("assinatura")) {
          toast.error(
            "Não foi possível concluir a assinatura. Verifique seu plano ou tente novamente mais tarde.",
          );
        } else if (error.message.includes("card_declined")) {
          toast.error(
            "Cartão recusado. Verifique os dados do cartão ou use outro método de pagamento.",
          );
        } else if (error.message.includes("expired_card")) {
          toast.error("Cartão expirado. Use outro cartão.");
        } else if (error.message.includes("insufficient_funds")) {
          toast.error("Saldo insuficiente. Use outro cartão ou método de pagamento.");
        } else {
          toast.error(`Erro ao processar pagamento: ${error.message}`);
        }
      } else {
        toast.error("Ocorreu um erro durante o pagamento. Tente novamente.");
      }

      setPaymentStatus("error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative">
      {paymentStatus === "processing" && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm">
          <ProcessandoPagamento />
        </div>
      )}

      <div className="space-y-6">
        <div className="p-5 bg-muted/30 rounded-lg border border-primary/30">
          <div className="flex flex-col items-center text-center mb-4">
            <div className="text-lg font-semibold mb-2">💳 Pagamento Seguro com Cartão</div>
          </div>

          <Card className="border-border/50 shadow-sm mt-4">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <CardTitle className="text-base font-semibold text-foreground font-['Montserrat',sans-serif]">
                  Detalhes do cartão
                </CardTitle>
                <div className="flex gap-1.5 flex-wrap">
                  {acceptedCardBrands.map((brand) => (
                    <span
                      key={brand}
                      className="text-[11px] font-semibold uppercase px-2 py-1 rounded-md bg-muted text-muted-foreground tracking-wider font-['Montserrat',sans-serif]"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label
                  htmlFor="card-element"
                  className="text-sm font-semibold text-muted-foreground font-['Montserrat',sans-serif] block mb-2.5"
                >
                  Número do cartão, validade e CVC
                </label>
                <div className="mt-2.5 rounded-xl border border-input bg-muted/50 p-3.5 transition-colors focus-within:border-ring">
                  <CardElement
                    id="card-element"
                    options={cardElementOptions}
                    onReady={(element) => {
                      cardElementRef.current = element;
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground font-['Montserrat',sans-serif]">
                <Lock className="h-3.5 w-3.5" />
                <span>Seus dados são criptografados e protegidos pela Stripe.</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-3">
          <Button
            onClick={handlePayment}
            disabled={isLoading || !stripe}
            className="w-full h-11 text-base font-semibold font-['Montserrat',sans-serif]"
            size="lg"
          >
            {isLoading ? "Processando..." : `Pagar R$ ${planInfo.valor},00`}
          </Button>

          <Button onClick={onClose} variant="outline" disabled={isLoading} className="w-full">
            Cancelar
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ReactivatePaymentSheet(props: ReactivatePaymentProps) {
  return (
    <Elements stripe={stripePromise}>
      <ReactivatePaymentContent {...props} />
    </Elements>
  );
}
