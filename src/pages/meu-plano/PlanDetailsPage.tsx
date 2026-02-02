import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRightLeft,
  CheckCircle,
  ChevronRight,
  CreditCard,
  CreditCardIcon as CreditCardOff,
  Loader2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import LoadingOverlay from "@/components/loading/LoadingOverlay";
import { PixPlanButton } from "@/components/meu-plano/PixPlanButton";
import { PaymentMethodUpdateForm } from "@/components/stripe/PaymentMethodUpdateForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AlterarPlanoService } from "@/services/api/plano/alterarPlanoService";
import { type Card as CardType, GetCardService } from "@/services/api/plano/GetCardService";
import {
  GetListaPagamentoService,
  type ListaPagamentoResponse,
} from "@/services/api/plano/listaPagamentoService";
import { httpClientInstance } from "@/services/httpClientInstance";
import { GetClientSecretService } from "@/services/plano/cancellationService";
import { type Plano, PlanosService } from "@/services/register/PlanosService";
import { useSessionStore } from "@/store/session";

const stripeKey = import.meta.env.VITE_PUBLIC_STRIPE_TOKEN_CLIENT;
const stripePromise = loadStripe(stripeKey);

function StripeElementsWrapper({
  children,
  clientSecret,
}: {
  children: React.ReactNode;
  clientSecret?: string;
}) {
  const options = clientSecret ? { clientSecret } : {};

  return (
    <Elements stripe={stripePromise} options={options}>
      {children}
    </Elements>
  );
}

export default function PlanDetailsPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [showPlanDialog, setShowPlanDialog] = useState(false);
  const [isChangingPlan, setIsChangingPlan] = useState(false);
  const [planoDoUsuario, setPlanoDoUsuario] = useState<Plano | null>(null);
  const [listaDePlanos, setListaDePlanos] = useState<Plano[]>([]);
  const [latestPaymentMethod, setLatestPaymentMethod] = useState<CardType | null>(null);
  const [clientSecret, setClientSecret] = useState("");
  const [ultimaMensalidade, setUltimaMensalidade] = useState<string>("");

  const { subscriptionPlan, session } = useSessionStore();
  const planosService = new PlanosService(httpClientInstance);
  const getCardService = new GetCardService(httpClientInstance);
  const getClientSecretService = new GetClientSecretService(httpClientInstance);
  const alterarPlanoService = new AlterarPlanoService(httpClientInstance);
  const getListaPagamentoService = new GetListaPagamentoService(httpClientInstance);

  const loadClientSecret = async () => {
    try {
      const setupIntent = await getClientSecretService.exec();
      if (setupIntent?.clientSecret) {
        setClientSecret(setupIntent.clientSecret);
      }
    } catch (error) {
      console.error("Erro ao carregar client secret:", error);
      toast.error("Erro ao carregar configuração de pagamento");
    }
  };

  const loadPaymentMethod = async () => {
    try {
      const paymentMethodsFromApi = await getCardService.exec();
      const latestCard = findLatestPaymentMethod(paymentMethodsFromApi);
      setLatestPaymentMethod(latestCard);
    } catch (error) {
      console.error("Erro ao carregar método de pagamento:", error);
    }
  };

  const loadPlanos = async () => {
    try {
      const response = await planosService.exec();
      setListaDePlanos(response.data);

      const planoEncontrado = response.data.find(
        (plano) => plano.id.toString() === subscriptionPlan,
      );
      setPlanoDoUsuario(planoEncontrado || null);
    } catch (error) {
      console.error("Erro ao carregar planos:", error);
      throw error;
    }
  };

  // Função para processar a última mensalidade
  const processarUltimaMensalidade = (pagamentos: ListaPagamentoResponse[]) => {
    if (!pagamentos || pagamentos.length === 0) {
      setUltimaMensalidade("");
      return;
    }

    // Filtrar apenas pagamentos com isOpen === true
    const pagamentosAbertos = pagamentos.filter((pagamento) => pagamento.isOpen === true);

    if (pagamentosAbertos.length === 0) {
      setUltimaMensalidade("");
      return;
    }

    // Encontrar o pagamento com data mais recente
    const pagamentoMaisRecente = pagamentosAbertos.reduce((maisRecente, atual) => {
      const dataRecente = new Date(maisRecente.createdAt);
      const dataAtual = new Date(atual.createdAt);
      return dataAtual > dataRecente ? atual : maisRecente;
    });

    // Formatar a data
    const data = new Date(pagamentoMaisRecente.createdAt);
    const mes = data.toLocaleDateString("pt-BR", { month: "long" });
    const ano = data.getFullYear();

    // Capitalizar primeira letra do mês
    const mesFormatado = mes.charAt(0).toUpperCase() + mes.slice(1);

    setUltimaMensalidade(`Última mensalidade paga de ${mesFormatado} de ${ano}`);
  };

  const loadSubscriptionData = async () => {
    try {
      setIsLoading(true);

      // Carregar dados em paralelo
      await Promise.all([loadPlanos(), loadPaymentMethod(), loadClientSecret()]);

      // Carregar lista de pagamentos
      const response = await getListaPagamentoService.exec();
      // console.log("tela principal", response);

      // Verificar se a resposta é um array
      if (Array.isArray(response)) {
        processarUltimaMensalidade(response);
      } else {
        console.warn("Formato de resposta inesperado:", response);
        setUltimaMensalidade("");
      }
    } catch (error) {
      console.error("Erro ao carregar dados da assinatura:", error);
      toast.error("Erro ao carregar informações do plano");
    } finally {
      setIsLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    loadSubscriptionData();
  }, []);

  const findLatestPaymentMethod = (methods: CardType[]): CardType | null => {
    if (!methods || methods.length === 0) {
      return null;
    }

    const sortedMethods = [...methods].sort((a, b) => {
      const dateA = typeof a.dataCriação === "string" ? new Date(a.dataCriação) : a.dataCriação;
      const dateB = typeof b.dataCriação === "string" ? new Date(b.dataCriação) : b.dataCriação;
      return dateB.getTime() - dateA.getTime();
    });

    return sortedMethods[0];
  };

  const formatCardBrand = (brand: string) => {
    const brands: { [key: string]: string } = {
      visa: "Visa",
      mastercard: "MasterCard",
      amex: "American Express",
      discover: "Discover",
      diners: "Diners Club",
      jcb: "JCB",
      unionpay: "UnionPay",
      elo: "Elo",
      hipercard: "Hipercard",
    };

    return brands[brand.toLowerCase()] || brand.charAt(0).toUpperCase() + brand.slice(1);
  };

  const handleChangePaymentMethod = async () => {
    if (!clientSecret) {
      toast.error("Configuração de pagamento não disponível. Tente novamente.");
      return;
    }

    setShowPaymentForm(true);
  };

  const handlePaymentSuccess = async () => {
    try {
      await loadPaymentMethod();
      toast.success("Cartão atualizado com sucesso!");
    } catch (error) {
      console.error("Erro ao recarregar método de pagamento:", error);
      toast.error("Erro ao atualizar informações do cartão");
    }
  };

  const handlePaymentFormClose = () => {
    setShowPaymentForm(false);
  };

  const handleBack = () => {
    navigate({ to: "/dashboard" });
  };

  const formatExpiryDate = (month: number, year: number) => {
    const formattedMonth = month.toString().padStart(2, "0");
    const formattedYear = year.toString().slice(-2);
    return `${formattedMonth}/${formattedYear}`;
  };

  const handleChangePlan = async (novoPlanoId: string) => {
    if (!session?.assinaturaId) {
      toast.error("Assinatura não encontrada");
      return;
    }

    setIsChangingPlan(true);
    try {
      await alterarPlanoService.exec(session?.assinaturaId, novoPlanoId);

      const novoPlano = listaDePlanos.find((plano) => plano.id.toString() === novoPlanoId);
      if (novoPlano) {
        setPlanoDoUsuario(novoPlano);
        setShowPlanDialog(false);

        toast.success("Plano alterado com sucesso!");
      }
    } catch (error) {
      console.error("Erro ao alterar plano:", error);
      toast.error("Erro ao alterar plano. Tente novamente.");
    } finally {
      setIsChangingPlan(false);
    }
  };

  const renderPlanOptions = () => (
    <div className="space-y-4">
      <h3 className="font-semibold text-lg">Escolha um novo plano</h3>
      <div className="grid gap-4">
        {listaDePlanos
          .filter((plano) => plano.id.toString() !== subscriptionPlan)
          .map((plano) => (
            <Button
              key={plano.id}
              variant="ghost"
              className="w-full h-auto p-4 hover:bg-green-100 border justify-start text-left"
              onClick={() => !isChangingPlan && handleChangePlan(plano.id.toString())}
              disabled={isChangingPlan}
            >
              <div className="flex items-start justify-between w-full">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold text-lg">{plano.nome}</h4>
                    {plano.prices?.[0]?.preco && (
                      <Badge variant="default">R$ {plano.prices[0].preco},00/mês</Badge>
                    )}
                  </div>

                  {plano.spans && plano.spans.length > 0 ? (
                    <div className="space-y-1">
                      {plano.spans.slice(0, 2).map((span) => (
                        <p
                          key={span}
                          className="text-sm text-muted-foreground flex items-center gap-1"
                        >
                          • {span}
                        </p>
                      ))}
                      {plano.spans.length > 2 && (
                        <p className="text-sm text-muted-foreground italic">
                          + {plano.spans.length - 2} outros benefícios
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {plano.descricao || "Sem descrição disponível"}
                    </p>
                  )}
                </div>

                <div className="ml-4">
                  {isChangingPlan ? (
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              </div>
            </Button>
          ))}
      </div>
    </div>
  );

  const renderContent = () => {
    if (isLoading) {
      return <LoadingOverlay visible={true} text="Carregando dados" />;
    }

    return (
      <>
        <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background">
          <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
              <Button variant="ghost" className="mb-4 gap-2" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4" />
                Voltar para o dashboard
              </Button>

              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-3xl font-bold">Meu Plano</h1>
                  <p className="text-muted-foreground mt-2">Gerencie seu método de pagamento</p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Coluna da Esquerda: Informações do Plano */}
              <div className="space-y-6">
                <Card className="shadow-lg">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-primary/10 p-3">
                        <CheckCircle className="h-8 w-8 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-2xl">
                          {planoDoUsuario?.nome || "Plano não identificado"}
                        </CardTitle>
                        <CardDescription>Detalhes do seu plano atual</CardDescription>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="font-semibold text-lg mb-3">Recursos do Plano</h3>
                      {planoDoUsuario?.spans && planoDoUsuario.spans.length > 0 ? (
                        <ul className="space-y-2">
                          {planoDoUsuario.spans.map((span) => (
                            <li key={span} className="flex items-start gap-2">
                              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{span}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          {planoDoUsuario?.descricao ||
                            "Acesso completo a todos os recursos de gestão fiscal, financeira e contábil."}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t space-y-4">
                      {planoDoUsuario?.prices?.[0]?.preco && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-muted-foreground">Valor mensal</p>
                              <p className="text-2xl font-bold">
                                R$ {planoDoUsuario.prices[0].preco},00
                                <span className="text-sm font-normal text-muted-foreground">
                                  /mês
                                </span>
                              </p>
                            </div>
                          </div>

                          {/* Botão PIX */}
                          <PixPlanButton
                            planId={planoDoUsuario.id.toString()}
                            planName={planoDoUsuario.nome}
                            amount={planoDoUsuario.prices[0].preco}
                            onSuccess={() => {
                              // Recarregar dados após sucesso
                              loadSubscriptionData();
                              toast.success("Plano alterado com sucesso!");
                            }}
                            className="w-full"
                          />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Coluna da Direita: Método de Pagamento E Alterar Plano */}
              <div className="space-y-6">
                <Card className="shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-xl">Método de Pagamento</CardTitle>
                    <CardDescription>Gerencie sua forma de pagamento</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-6">
                    {latestPaymentMethod ? (
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 p-4 border rounded-lg">
                          <div className="rounded-lg bg-muted p-3">
                            <CreditCard className="h-6 w-6" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">
                              {formatCardBrand(latestPaymentMethod.brand)} ••••{" "}
                              {latestPaymentMethod.last4}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Expira em:{" "}
                              {formatExpiryDate(
                                latestPaymentMethod.expMonth,
                                latestPaymentMethod.expYear,
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <Button
                            onClick={handleChangePaymentMethod}
                            disabled={!clientSecret}
                            className="w-full"
                          >
                            {!clientSecret ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Configurando...
                              </>
                            ) : (
                              "Trocar Cartão"
                            )}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 p-4 border rounded-lg">
                          <div className="rounded-lg bg-muted p-3">
                            <CreditCardOff className="h-6 w-6" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">Nenhum cartão cadastrado</p>
                            <p className="text-sm text-muted-foreground">
                              Adicione um cartão para pagamentos recorrentes
                            </p>
                          </div>
                        </div>

                        <Button
                          onClick={handleChangePaymentMethod}
                          disabled={!clientSecret}
                          className="w-full"
                        >
                          {!clientSecret ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Configurando...
                            </>
                          ) : (
                            "Adicionar Cartão"
                          )}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-xl flex items-center gap-2">
                      <ArrowRightLeft className="h-5 w-5" />
                      Alterar Plano
                    </CardTitle>
                    <CardDescription>Escolha entre nossos planos disponíveis</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-muted p-2">
                          <CheckCircle className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">Plano atual: {planoDoUsuario?.nome}</p>
                          <p className="text-sm text-muted-foreground">
                            {
                              listaDePlanos.filter((p) => p.id.toString() !== subscriptionPlan)
                                .length
                            }
                            {listaDePlanos.filter((p) => p.id.toString() !== subscriptionPlan)
                              .length === 1
                              ? " opção"
                              : " opções"}{" "}
                            disponível
                            {listaDePlanos.filter((p) => p.id.toString() !== subscriptionPlan)
                              .length === 1
                              ? ""
                              : "s"}
                          </p>
                        </div>
                      </div>

                      <Button onClick={() => setShowPlanDialog(true)} variant="default">
                        Ver Planos
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {ultimaMensalidade && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800 font-medium">✅ {ultimaMensalidade}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {showPaymentForm && clientSecret && (
          <StripeElementsWrapper clientSecret={clientSecret}>
            <PaymentMethodUpdateForm
              clientSecret={clientSecret}
              isOpen={showPaymentForm}
              onClose={handlePaymentFormClose}
              onSuccess={handlePaymentSuccess}
              customerName={session?.nome || ""}
              customerEmail={session?.email || ""}
            />
          </StripeElementsWrapper>
        )}

        <Dialog open={showPlanDialog} onOpenChange={setShowPlanDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Alterar Plano</DialogTitle>
              <DialogDescription>Selecione um novo plano para sua assinatura.</DialogDescription>
            </DialogHeader>

            {renderPlanOptions()}

            <div className="flex justify-end pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => setShowPlanDialog(false)}
                disabled={isChangingPlan}
              >
                Cancelar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  };

  return <StripeElementsWrapper>{renderContent()}</StripeElementsWrapper>;
}
