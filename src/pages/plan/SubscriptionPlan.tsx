import { PlanosService } from "@/services/api/auth/PlanosService";
import { GetClientSecretService } from "@/services/api/subscription/cancellationService";
import { Card, GetCardService } from "@/services/api/subscription/cardPaynt";
import useSessionStore from "@/store/session";
import useToastifyStore from "@/store/toastify";
import { Plano } from "@/types/dtos/company";
import { CardElement, Elements, loadStripe, useElements, useStripe } from '@stripe/stripe-js';
import { useEffect, useState } from "react";
import { useTheme } from "styled-components";
import * as S from "./styles";


// Carrega o Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface SubscriptionPlanScreenWebProps { }

function SubscriptionPlanScreenContent() {
    const theme = useTheme();
    const { useToastify } = useToastifyStore();
    const [isLoading, setIsLoading] = useState(true);
    const [isChangingCard, setIsChangingCard] = useState(false);
    const getPlanos = new PlanosService();
    const client = new GetClientSecretService();
    const [listaDePlanos, setListaDePlanos] = useState<Plano[]>([]);
    const [planoDoUsuario, setPlanoDoUsuario] = useState<Plano | null>(null);
    const [latestPaymentMethod, setLatestPaymentMethod] = useState<Card | null>(null);
    const [clientSecret, setClientSecret] = useState("");
    const getCardService = new GetCardService();
    const { subscriptionPlan } = useSessionStore();
    const planosService = new PlanosService(httpClientInstance);
    

    const stripe = useStripe();
    const elements = useElements();

    useEffect(() => {
        loadPlanos();
        loadSubscriptionData();
    }, []);

    const loadSubscriptionData = async () => {
        try {
            setIsLoading(true);
            await Promise.all([
                loadClientSecret(),
                loadPaymentMethod()
            ]);
        } catch (error) {
            console.error("Erro ao carregar dados da assinatura:", error);
            useToastify({
                type: "error",
                message: "Erro ao carregar informações do plano",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const loadPlanos = async () => {
        try {
            const plano = await getPlanos.exec();
            setListaDePlanos(plano.data);
            const planoEncontrado = plano.data.find(plano =>
                plano.id.toString() === subscriptionPlan
            );
            setPlanoDoUsuario(planoEncontrado || null);
        } catch (error) {
            console.error("Erro ao carregar planos:", error);
            throw error;
        }
    };

    const loadClientSecret = async () => {
        try {
            const setupIntent = await client.exec();
            if (setupIntent && (setupIntent as any).clientSecret) {
                setClientSecret((setupIntent as any).clientSecret);
            }
        } catch (error) {
            console.error("Erro ao carregar client secret:", error);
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

    const findLatestPaymentMethod = (methods: Card[]): Card | null => {
        if (!methods || methods.length === 0) {
            return null;
        }
        const sortedMethods = [...methods].sort((a, b) => {
            return new Date(b.dataCriação).getTime() - new Date(a.dataCriação).getTime();
        });
        return sortedMethods[0];
    };

    const handleChangePaymentMethod = async () => {
        if (!stripe || !elements || !clientSecret) {
            useToastify({
                type: "error",
                message: "Configuração de pagamento não disponível. Tente novamente.",
            });
            return;
        }

        setIsChangingCard(true);

        try {
            const cardElement = elements.getElement(CardElement);

            if (!cardElement) {
                throw new Error("Elemento do cartão não encontrado");
            }

            const { error: setupError, setupIntent } = await stripe.confirmCardSetup(
                clientSecret,
                {
                    payment_method: {
                        card: cardElement,
                    },
                }
            );

            if (setupError) {
                console.error("Erro ao confirmar setup:", setupError);
                throw setupError;
            }

            if (setupIntent.status === 'succeeded') {
                useToastify({
                    type: "success",
                    message: "Cartão atualizado com sucesso!",
                });
                await loadPaymentMethod();

                // Limpa o elemento do cartão
                cardElement.clear();
            }

        } catch (error: any) {
            console.error("Erro ao trocar cartão:", error);

            if (error.code === 'payment_intent_canceled') {
                useToastify({
                    type: "info",
                    message: "Operação cancelada pelo usuário",
                });
            } else {
                useToastify({
                    type: "error",
                    message: "Erro ao atualizar cartão. Tente novamente.",
                });
            }
        } finally {
            setIsChangingCard(false);
        }
    };

    const formatCardBrand = (brand: string) => {
        const brands: { [key: string]: string } = {
            'visa': 'Visa',
            'mastercard': 'MasterCard',
            'amex': 'American Express',
            'discover': 'Discover',
            'diners': 'Diners Club',
            'jcb': 'JCB',
            'unionpay': 'UnionPay'
        };
        return brands[brand.toLowerCase()] || brand.charAt(0).toUpperCase() + brand.slice(1);
    };

    const cardElementOptions = {
        style: {
            base: {
                fontSize: '16px',
                color: '#1A1A1A',
                fontFamily: '"Inter", "Helvetica Neue", Arial, sans-serif',
                fontWeight: 500,
                '::placeholder': {
                    color: '#9CA3AF',
                },
                iconColor: '#1DC18B',
                letterSpacing: '0.4px'
            },
            empty: {
                color: '#1A1A1A'
            },
            invalid: {
                color: '#D93025',
                iconColor: '#D93025'
            }
        },
        hidePostalCode: true
    };

    if (isLoading) {
        return (
            <S.LoadingContainer>
                <S.LoadingText>Carregando informações do plano...</S.LoadingText>
            </S.LoadingContainer>
        );
    }

    if (!listaDePlanos || !planoDoUsuario) {
        return (
            <S.LoadingContainer>
                <S.LoadingText>Erro ao carregar informações do plano</S.LoadingText>
            </S.LoadingContainer>
        );
    }

    return (
        <S.Container>
            <S.ContentContainer>
                <S.PlanInfoContainer>
                    <S.PlanTitle>{planoDoUsuario?.nome}</S.PlanTitle>

                    {planoDoUsuario?.spans && planoDoUsuario.spans.length > 0 ? (
                        <S.SpansContainer>
                            {planoDoUsuario.spans.map((span, index) => (
                                <S.SpanItem key={index}>
                                    <S.SpanDot>
                                        <span style={{ color: theme.COLORS.SECONDARY }}>✓</span>
                                    </S.SpanDot>
                                    <S.SpanText>{span}</S.SpanText>
                                </S.SpanItem>
                            ))}
                        </S.SpansContainer>
                    ) : (
                        <S.PlanDescription>
                            {planoDoUsuario?.descricao || "Acesso completo a todos os recursos de gestão fiscal, financeira e contábil."}
                        </S.PlanDescription>
                    )}

                    {planoDoUsuario?.prices?.[0]?.preco && (
                        <S.PlanDescription>
                            Preço: R$ {planoDoUsuario.prices[0].preco},00/mês
                        </S.PlanDescription>
                    )}
                </S.PlanInfoContainer>

                <S.PaymentMethodContainer>
                    <S.PaymentMethodTitle>Método de Pagamento</S.PaymentMethodTitle>

                    {latestPaymentMethod ? (
                        <>
                            <S.PaymentMethodCard>
                                <S.CardInfoContainer>
                                    <S.CardIcon>
                                        <span style={{ color: theme.COLORS.SECONDARY }}>💳</span>
                                    </S.CardIcon>
                                    <div style={{ flex: 1 }}>
                                        <S.CardNumber>
                                            {formatCardBrand(latestPaymentMethod.brand)} •••• {latestPaymentMethod.last4}
                                        </S.CardNumber>
                                        <S.PlanDescription>
                                            Expira em: {latestPaymentMethod.expMonth.toString().padStart(2, '0')}/{latestPaymentMethod.expYear}
                                        </S.PlanDescription>
                                    </div>
                                </S.CardInfoContainer>

                                <S.ChangeCardButton
                                    onClick={handleChangePaymentMethod}
                                    disabled={isChangingCard || !clientSecret || !stripe}
                                >
                                    {isChangingCard ? (
                                        <S.LoadingText>Alterando...</S.LoadingText>
                                    ) : (
                                        <S.ChangeCardText>
                                            {!clientSecret ? "Configurando..." : "Trocar Cartão"}
                                        </S.ChangeCardText>
                                    )}
                                </S.ChangeCardButton>
                            </S.PaymentMethodCard>

                            {/* Formulário para trocar cartão */}
                            <S.CardFormContainer>
                                <S.CardFormTitle>Adicionar novo cartão</S.CardFormTitle>
                                <S.CardElementContainer>
                                    <CardElement options={cardElementOptions} />
                                </S.CardElementContainer>
                                <div style={{
                                    display: 'flex',
                                    gap: '8px',
                                    alignItems: 'center',
                                    fontSize: '12px',
                                    color: '#4B5563',
                                    marginTop: '8px'
                                }}>
                                    <span>🔒</span>
                                    <span>Seus dados são criptografados e protegidos pela Stripe.</span>
                                </div>
                            </S.CardFormContainer>
                        </>
                    ) : (
                        <S.PaymentMethodCard>
                            <S.CardInfoContainer>
                                <S.CardIcon>
                                    <span style={{ color: theme.COLORS.GRAY }}>💳</span>
                                </S.CardIcon>
                                <div style={{ flex: 1 }}>
                                    <S.CardNumber>Nenhum cartão cadastrado</S.CardNumber>
                                    <S.PlanDescription>
                                        Adicione um cartão para pagamentos recorrentes
                                    </S.PlanDescription>
                                </div>
                            </S.CardInfoContainer>

                            <S.ChangeCardButton
                                onClick={handleChangePaymentMethod}
                                disabled={isChangingCard || !clientSecret || !stripe}
                            >
                                {isChangingCard ? (
                                    <S.LoadingText>Adicionando...</S.LoadingText>
                                ) : (
                                    <S.ChangeCardText>
                                        {!clientSecret ? "Configurando..." : "Adicionar Cartão"}
                                    </S.ChangeCardText>
                                )}
                            </S.ChangeCardButton>
                        </S.PaymentMethodCard>
                    )}
                </S.PaymentMethodContainer>
            </S.ContentContainer>
        </S.Container>
    );
}

export default function SubscriptionPlanScreenWeb(props: SubscriptionPlanScreenWebProps) {
    return (
        <Elements stripe={stripePromise}>
            <SubscriptionPlanScreenContent {...props} />
        </Elements>
    );
}