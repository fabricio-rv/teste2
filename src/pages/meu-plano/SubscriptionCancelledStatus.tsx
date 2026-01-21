import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Ban, RefreshCw, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ReactivatePaymentSheet } from "@/components/meu-plano/ReactivatePayment";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { httpClientInstance } from "@/services/httpClientInstance";
import { PlanosService } from "@/services/register/PlanosService";
import { useSessionStore } from "@/store/session";
import Checkbox from "@/utils/checkbox";

interface Plano {
  id: number;
  nome: string;
  prices: Array<{
    preco: number;
    id: number;
    priceIdStripe: string;
  }>;
}

export default function SubscriptionCancelledStatus() {
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [planInfo, setPlanInfo] = useState({
    nome: "",
    valor: "",
    priceStripeId: "",
    planoId: 0,
    priceId: 0,
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { subscriptionPlan, session } = useSessionStore();
  const planosService = new PlanosService(httpClientInstance);
  const clearSession = useSessionStore((state) => state.clearSession);

  useEffect(() => {
    toast.info("Sua assinatura está cancelada. Reative para continuar.", { duration: 4000 });

    const fetchPlanInfo = async () => {
      try {
        setLoading(true);
        const resposta = await planosService.exec();

        if (resposta.data && resposta.data.length > 0 && subscriptionPlan) {
          const planoEncontrado = resposta.data.find(
            (plano: Plano) => plano.id === Number(subscriptionPlan),
          );

          if (planoEncontrado) {
            const price = planoEncontrado.prices[0];
            const preco = price?.preco;

            setPlanInfo({
              nome: planoEncontrado.nome,
              valor: preco ? preco.toFixed(2).replace(".", ",") : "0,00",
              priceStripeId: price?.priceIdStripe || "",
              planoId: planoEncontrado.id,
              priceId: price?.id || 0,
            });
          } else {
            toast.error("Não foi possível carregar as informações do plano.");
          }
        } else {
          toast.error("Não foi possível carregar as informações do plano.");
        }
      } catch (error) {
        console.error("Erro ao buscar informações do plano:", error);
        toast.error("Erro ao carregar informações do plano.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlanInfo();
  }, [subscriptionPlan, planosService.exec]);

  const handleNextStep = () => {
    if (!acceptedTerms) {
      toast.info("Você deve aceitar os termos para continuar.");
      return;
    }

    setShowPayment(true);
  };

  const handlePaymentSuccess = () => {
    toast.success("Assinatura reativada com sucesso!");
    setTimeout(() => {
      navigate({ to: "/dashboard" });
    }, 1500);
  };

  const handleClosePayment = () => {
    setShowPayment(false);
  };

  const handleLogout = () => {
    clearSession();
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    navigate({ to: "/auth/login" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <div className="container mx-auto flex min-h-screen items-center justify-center px-4 py-12">
        <div
          className={`w-full transition-all duration-300 ${showPayment ? "max-w-6xl" : "max-w-3xl"}`}
        >
          <div
            className={`flex gap-6 transition-all duration-300 ${showPayment ? "flex-row" : "flex-col"}`}
          >
            <div className={`transition-all duration-300 ${showPayment ? "w-1/2" : "w-full"}`}>
              <Card className="shadow-lg border-border/80 bg-card/90 h-full">
                <CardHeader className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Button variant="ghost" onClick={handleLogout} className="gap-2 mb-4">
                      <ArrowLeft className="h-4 w-4" />
                      Voltar
                    </Button>

                    <div className="flex items-center gap-2 text-destructive">
                      <Ban className="h-5 w-5" />
                      <span className="text-sm font-semibold uppercase tracking-wide">
                        Acesso bloqueado
                      </span>
                    </div>
                  </div>

                  <div className="text-center">
                    <CardTitle className="text-3xl">
                      {showPayment ? "Reativar Assinatura" : "Reativar Assinatura"}
                    </CardTitle>
                    <CardDescription>
                      {showPayment
                        ? "Complete o pagamento para reativar sua conta"
                        : "Reative seu plano para recuperar o acesso completo aos serviços da Lybber."}
                    </CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div className="space-y-4 p-4 rounded-lg border border-border/70 bg-muted/40">
                    <p className="text-sm text-muted-foreground">
                      Para reativar sua assinatura, você precisará realizar o pagamento que será
                      recorrente todo mês na mesma data deste pagamento.
                    </p>

                    {loading ? (
                      <div className="animate-pulse space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm text-muted-foreground">
                          É uma assinatura com cobrança recorrente mensal. O valor de{" "}
                          <span className="font-semibold text-green-600">R$ {planInfo.valor}</span>{" "}
                          será cobrado automaticamente no seu cartão de crédito todo mês. Você pode
                          cancelar a qualquer momento na área 'Minha Conta'. Ao cancelar, a cobrança
                          do mês atual será mantida e as futuras serão interrompidas.
                        </p>

                        <div className="mt-4 space-y-2">
                          <div className="flex items-center">
                            <span className="text-sm font-medium mr-1">Valor:</span>
                            <span className="text-sm font-bold text-green-600">
                              R$ {planInfo.valor}
                            </span>
                          </div>

                          <div className="flex items-center">
                            <span className="text-sm font-medium mr-1">Plano:</span>
                            <span className="text-sm font-bold text-green-600">
                              {planInfo.nome}
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex items-start space-x-2 p-4 rounded-lg border border-border/70">
                    <Checkbox
                      checked={acceptedTerms}
                      onChange={(checked) => setAcceptedTerms(checked as boolean)}
                      variant="white"
                    >
                      Li, aceito e concordo com os termos de assinatura
                    </Checkbox>
                  </div>

                  <Separator />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg border border-border/70 bg-muted/40 p-4">
                      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                        <RefreshCw className="h-5 w-5 text-primary" />
                        Reativar assinatura
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Clique em próximo, finalize o pagamento para voltar a usar a plataforma.
                      </p>
                    </div>

                    <div className="rounded-lg border border-border/70 bg-muted/40 p-4">
                      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Shield className="h-5 w-5 text-primary" />
                        Dados preservados
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Suas configurações ficam guardadas e serão restauradas após a reativação.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                    <Button variant="ghost" asChild className="w-full sm:w-auto">
                      <a href="https://wa.me/11966998666" target="_blank" rel="noreferrer">
                        Falar com suporte
                      </a>
                    </Button>

                    <Button variant="outline" onClick={handleLogout} className="w-full sm:w-auto">
                      Cancelar
                    </Button>

                    <Button
                      onClick={handleNextStep}
                      disabled={!acceptedTerms || loading || !planInfo.priceStripeId}
                      className="w-full sm:w-auto"
                    >
                      {loading ? "Carregando..." : "Próximo"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {showPayment && (
              <div className="w-1/2 transition-all duration-300 animate-in slide-in-from-right">
                <Card className="shadow-lg border-border/80 bg-card/90 h-full">
                  <CardHeader>
                    <CardTitle className="text-2xl">Pagamento</CardTitle>
                    <CardDescription>
                      Insira os dados do seu cartão para reativar sua assinatura
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ReactivatePaymentSheet
                      planInfo={planInfo}
                      customerIdStripe={session?.customerId}
                      onSuccess={handlePaymentSuccess}
                      onClose={handleClosePayment}
                    />
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
