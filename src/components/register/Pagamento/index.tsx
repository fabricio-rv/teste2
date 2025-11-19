import { IPagesRegister } from "@/pages/Register";
import lybber from "../../../assets/LogoLarge.png"
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import type { StripeCardElement, StripeCardElementOptions } from '@stripe/stripe-js';
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { ButtonPersonalizado } from "../../../components/button/ButtonPersonalizado/ButtonPersonalizado";
import { CheckoutCardService } from "../../../services/CheckoutCard";
import { httpClientInstance } from "../../../services/httpClientInstance";
import persistenceService from "../../../services/persistenceService";
import { RastreioUsuarioService } from "../../../services/rastreioUsuarioService";
import { RegisterService } from "../../../services/RegisterService";
import { SendEmailUserService } from "../../../services/SendEmailUserService";
import useRegisterStore from "../../../store/registes";
import AlertBox from "../../../utils/alertBox/index";
import Checkbox from "../../../utils/checkbox/index";
import { generateSecurePassword } from "../../../utils/generatePassoword/index";
import { formatNumeroCelular } from "../../../utils/validarNumeroCelular";
import { ConfirmacaoPagamento, ProcessandoPagamento } from "../confirmacaoPagamento";
import * as S from "./styles";

type FormData = {
    nomeImprecoNoCartao?: string;
    cpfDoCartao: string;
    senha: string;
};

type PagamentoProps = {
    nextPage: (page_id: IPagesRegister) => void;
    onRegistrationComplete?: () => void;
};

type PaymentStatus = 'idle' | 'processing' | 'success' | 'error';

interface StripePaymentIntentResponse {
    sucesso: boolean;
    clientSecret?: string;
    ephemeralKey?: string;
    error?: string;
    mensagem?: string;
}

interface RegisterResponse {
    sucesso: boolean;
    data?: {
        customerIdStripe: string;
        mensagem: string;
        sucesso: boolean;
    };
    status?: number;
}

// Inicializar Stripe para web
const stripeKey = import.meta.env.PUBLIC_STRIPE_TOKEN_CLIENT || 'your-publishable-key';
console.log("🔑 Usando chave Stripe:", stripeKey.substring(0, 20) + "...");
const stripePromise = loadStripe(stripeKey);

// Componente interno para usar hooks do Stripe
function PagamentoContent({ nextPage, onRegistrationComplete }: PagamentoProps) {
    const [paymentMethod, setPaymentMethod] = useState("");
    const [nomeTitular, setNomeTitular] = useState("");
    const registerService = new RegisterService(httpClientInstance);
    const sendEmailUserService = new SendEmailUserService(httpClientInstance)
    const checkoutCardService = new CheckoutCardService(httpClientInstance)
    const [isLoading, setIsLoading] = useState(false);
    const acceptedCardBrands = ["Visa", "Mastercard", "Elo", "Amex"];

    // Stripe para web
    const stripe = useStripe();
    const elements = useElements();
    const cardElementRef = useRef<StripeCardElement | null>(null);

    useEffect(() => {
        return () => {
            cardElementRef.current = null;
        };
    }, []);

    useEffect(() => {
        if (paymentMethod !== "Cartao") {
            cardElementRef.current = null;
        }
    }, [paymentMethod]);

    // Log para debug do estado do Stripe
    useEffect(() => {
        console.log("🔍 Estado do Stripe no componente:", {
            stripe: !!stripe,
            elements: !!elements
        });
    }, [stripe, elements]);

    const [customerId, setCustomerId] = useState("");
    const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('idle');
    const [showSuccess, setShowSuccess] = useState(false);
    const dadosPlano = useRegisterStore.getState().plano;
    const rastreioUsuarioService = new RastreioUsuarioService(httpClientInstance)

    const {
        watch,
        setValue,
    } = useForm<FormData>();

    const watchedFields = watch();

    const cardElementOptions = useMemo<StripeCardElementOptions>(() => ({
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
    }), []);

    useEffect(() => {
        loadSavedData();
        const fetchData = async () => {
            await loadSavedData();
        };
        fetchData();
    }, []);

    // Nova função para processar pagamento com Stripe na web (implementação oficial)
    const processarPagamentoCartaoWeb = async (userId: string) => {
        console.log("🔍 Iniciando processarPagamentoCartaoWeb");
        console.log("🔍 Estado do Stripe:", {
            stripe: !!stripe,
            elements: !!elements,
            stripeKeys: stripe ? Object.keys(stripe) : 'null',
            elementsType: typeof elements
        });

        // Verificação simples seguindo documentação oficial
        if (!stripe || !elements) {
            console.log("🔍 Stripe ainda está carregando...");
            return false;
        }

        const cardElement = cardElementRef.current || elements.getElement(CardElement);

        if (!cardElement) {
            console.error("❌ Elemento do cartão não encontrado antes do processamento");
            alert("Não conseguimos acessar o formulário do cartão. Recarregue a página e tente novamente.");
            setPaymentStatus('error');
            return false;
        }

        setIsLoading(true);
        setPaymentStatus('processing');

        try {
            const storeData = useRegisterStore.getState().getDadosCompletos();

            if (!storeData.email || !storeData.fullName) {
                alert("Dados incompletos para processar o pagamento.");
                setPaymentStatus('error');
                return false;
            }

            // Criar payment intent no servidor
            const paymentIntentResult = await createPaymentIntentOnServer(userId);

            if (!paymentIntentResult?.clientSecret) {
                console.error("❌ CLIENT SECRET INVÁLIDO OU NÃO ENCONTRADO");
                alert("Erro ao inicializar o pagamento. Tente novamente.");
                setPaymentStatus('error');
                return false;
            }

            console.log("✅ CardElement disponível antes da confirmação do pagamento");
            console.log("🔍 Iniciando stripe.confirmCardPayment...");
            console.log("🔍 ClientSecret:", paymentIntentResult.clientSecret.substring(0, 20) + "...");

            const billingDetails = {
                name: nomeTitular || storeData.fullName,
                email: storeData.email,
                phone: storeData.phoneNumber,
                address: {
                    city: storeData.endereco?.cidade || "",
                    country: "BR",
                    line1: storeData.endereco ? `${storeData.endereco.logradouro}, ${storeData.endereco.numero}` : "",
                    postal_code: storeData.endereco?.cep?.replace(/[^0-9]/g, "") || "",
                    state: storeData.endereco?.estado || ""
                },
            };

            console.log("🔍 Billing details:", billingDetails);

            const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
                paymentIntentResult.clientSecret,
                {
                    payment_method: {
                        card: cardElement,
                        billing_details: billingDetails,
                    },
                }
            );

            console.log("🔍 Resposta do stripe.confirmCardPayment:", {
                hasError: !!stripeError,
                errorMessage: stripeError?.message,
                paymentIntentStatus: paymentIntent?.status
            });

            if (stripeError) {
                console.error("❌ Erro no pagamento:", stripeError);
                alert(`Erro ao processar pagamento: ${stripeError.message}`);
                setPaymentStatus('error');
                return false;
            }

            if (paymentIntent?.status === 'succeeded') {
                console.log('🎉 Pagamento realizado com sucesso!');
                setPaymentStatus('success');

                alert("Pagamento realizado com sucesso!");

                // Enviar email com senha temporária
                const senha = generateSecurePassword({
                    length: 8,
                    numbers: true,
                    symbols: false,
                    uppercase: true,
                    lowercase: true
                });

                useRegisterStore.getState().setSenha(senha);

                const envioEmail = await sendEmailUserService.exec(storeData.email, senha);

                if (envioEmail.sucesso) {
                    console.log('✅ Email enviado com sucesso');
                    setShowSuccess(true);

                    const phoneNumberFormatted = formatNumeroCelular(storeData.phoneNumber);
                    const dadosParaEnviar = {
                        nome: storeData.fullName,
                        email: storeData.email,
                        contato: phoneNumberFormatted,
                        tela: "3",
                        dataRastreio: new Date(),
                        cidade: storeData.endereco.cidade,
                        estado: storeData.endereco.estado
                    };

                    await rastreioUsuarioService.exec(dadosParaEnviar);
                    // nextPage("screenChangePasswordFirstAccess");
                } else {
                    console.error('❌ Erro ao enviar email:', envioEmail);
                    alert("Pagamento realizado, mas houve um erro ao enviar a senha temporária. Entre em contato com o suporte.");
                    await clearAllData();
                    setShowSuccess(true);
                }

                return true;
            }

            return false;

        } catch (err) {
            console.error("❌ Erro geral no processamento do pagamento:", err);

            // Tratamento mais específico de erros
            if (err instanceof Error) {
                if (err.message.includes('Elemento do cartão não encontrado')) {
                    alert("O formulário de pagamento não está disponível. Por favor, recarregue a página e tente novamente.");
                } else if (err.message.includes('Customer ID inválido')) {
                    alert("Erro na identificação do cliente. Por favor, comece o cadastro novamente.");
                } else if (err.message.includes('Cliente não encontrado')) {
                    alert("Cliente não encontrado. Por favor, verifique seus dados e tente novamente.");
                } else {
                    alert(`Erro no pagamento: ${err.message}`);
                }
            } else {
                alert("Ocorreu um erro durante o pagamento. Tente novamente.");
            }

            setPaymentStatus('error');
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    // Atualizar função principal de processamento
    const handleProcessPayment = async () => {
        if (!paymentMethod) {
            alert("Selecione o método de pagamento para continuar.");
            setPaymentStatus('error');
            return;
        }

        setPaymentStatus('processing');
        await saveCurrentData();

        const store = useRegisterStore.getState();
        const dadosCompletos = store.getDadosCompletos();

        if (!dadosCompletos.fullName || !dadosCompletos.email) {
            alert("Dados incompletos. Complete o cadastro antes de prosseguir com o pagamento.");
            setPaymentStatus('error');
            return;
        }

        if (!dadosCompletos.cpf || dadosCompletos.cpf.length < 11) {
            alert("CPF inválido ou incompleto.");
            setPaymentStatus('error');
            return;
        }

        const storeData = store.getDadosCompletos();

        // CORREÇÃO: Criar registerData seguindo a interface correta
        const registerData = {
            nome: storeData.fullName,
            cpf: storeData.cpf,
            email: storeData.email,
            telefone: storeData.phoneNumber,
            endereco: storeData.endereco,
            atividadesRegistro: storeData.atividadeRegistro,
        };

        let activeCustomerId = customerId;

        if (!activeCustomerId || !activeCustomerId.startsWith("cus_")) {
            try {
                const response = await registerService.exec(registerData) as RegisterResponse;

                // Verifique tanto response.sucesso quanto response.data.sucesso
                if (!response?.sucesso || !response.data?.sucesso) {
                    console.error("❌ Erro ao criar usuário:", response);
                    alert("Erro ao criar usuário. Tente novamente.");
                    setPaymentStatus('error');
                    return;
                }

                // Acesse o customerIdStripe dentro de data
                const createdCustomerId = response.data.customerIdStripe;

                console.log("✅ Customer ID recebido:", createdCustomerId);

                if (typeof createdCustomerId !== "string" || !createdCustomerId.startsWith("cus_")) {
                    console.error("❌ Backend retornou customerIdStripe inválido:", createdCustomerId);
                    alert("❌ Erro no servidor: Customer não foi criado no Stripe.");
                    setPaymentStatus('error');
                    return;
                }

                activeCustomerId = createdCustomerId;
                setCustomerId(createdCustomerId);
            } catch (registerError) {
                console.error("❌ Erro no RegisterService:", registerError);
                alert(`Erro no cadastro: ${(registerError as any)?.message || 'Erro desconhecido'}`);
                setPaymentStatus('error');
                return;
            }
        }

        await processarPagamentoCartaoWeb(activeCustomerId);
    };

    // Manter funções que não dependem de plataforma
    const loadSavedData = async () => {
        try {
            const savedProgress = await persistenceService.loadProgress();
            if (savedProgress?.formData.pagamento) {
                const { paymentMethod, nomeTitular, cpfDoCartao } = savedProgress.formData.pagamento;
                if (paymentMethod) setPaymentMethod(paymentMethod);
                if (nomeTitular) setNomeTitular(nomeTitular);
                if (cpfDoCartao) setValue('cpfDoCartao', cpfDoCartao);
            }
        } catch (error) {
            console.error('Erro ao carregar dados salvos do Pagamento:', error);
        }
    };

    const saveCurrentData = async () => {
        try {
            const currentFormValues = watchedFields;
            const pagamentoData = {
                paymentMethod,
                nomeTitular,
                cpfDoCartao: currentFormValues.cpfDoCartao || '',
            };

            if (pagamentoData.paymentMethod || pagamentoData.nomeTitular || pagamentoData.cpfDoCartao) {
                const currentProgress = await persistenceService.loadProgress() || {
                    currentPage: "pagamentoDoPlano",
                    formData: {},
                    timestamp: Date.now(),
                };

                const updatedProgress = {
                    ...currentProgress,
                    formData: {
                        ...currentProgress.formData,
                        pagamento: pagamentoData,
                    },
                    timestamp: Date.now(),
                };

                await persistenceService.saveProgress(updatedProgress);
            }
        } catch (error) {
            console.error('Erro ao salvar dados do Pagamento:', error);
        }
    };

    const clearAllData = async () => {
        try {
            useRegisterStore.getState().clearStore();
            await persistenceService.clearProgress();
            onRegistrationComplete?.();
        } catch (error) {
            console.error('Erro ao limpar dados após pagamento:', error);
        }
    };

    const createPaymentIntentOnServer = async (
        customerStripeId?: string
    ): Promise<StripePaymentIntentResponse> => {
        try {
            const finalCustomerId = customerStripeId || customerId || "";

            console.log('🔄 Customer ID para Payment Intent:', finalCustomerId);

            if (!finalCustomerId || finalCustomerId === "string" || !finalCustomerId.startsWith("cus_")) {
                console.error("❌ INVALID CUSTOMER ID:", finalCustomerId);
                throw new Error(`Customer ID inválido: ${finalCustomerId}`);
            }

            const requestData = {
                priceStripeId: dadosPlano?.priceStripeId || "",
                costumerStripeId: finalCustomerId,
                planoId: dadosPlano?.planoId || 0,
                priceId: dadosPlano?.priceId || 0,
                paymentMethod: 'card',
                setup_future_usage: 'on_session'
            };

            console.log('🔄 Criando Payment Intent no servidor:', requestData);
            const checkoutResponse = await checkoutCardService.exec(requestData);
            console.log("Resposta checkout-cartao", checkoutResponse);

            // Fazer type assertion para any para acessar as propriedades reais
            const response = checkoutResponse as any;

            // ADICIONE ESTE LOG PARA VER A ESTRUTURA COMPLETA
            console.log("🔍 Estrutura COMPLETA da resposta:", {
                respostaCompleta: response,
                successo: response.successo,
                sucesso: response.sucesso,
                status: response.status,
                data: response.data
            });

            // CORREÇÃO: Verificar tanto 'successo' quanto 'sucesso' no nível superior
            const isSuccess = response.successo === true || response.sucesso === true;

            // CORREÇÃO: Tentar clientSecret em diferentes locais
            const clientSecret = response.data?.clientSecret ||
                response.clientSecret ||
                response.data?.ClientSecret;

            console.log("🔍 Verificação:", {
                isSuccess,
                clientSecret,
                temSuccesso: response.successo,
                temSucesso: response.sucesso,
                temClientSecret: !!clientSecret,
                dataTemClientSecret: !!response.data?.clientSecret
            });

            if (!isSuccess || !clientSecret) {
                const serverMessage = response.data?.mensagem ||
                    response.mensagem ||
                    response.data?.message ||
                    'Erro na API do servidor ao criar checkout';
                console.error("❌ Checkout falhou:", {
                    successo: response.successo,
                    sucesso: response.sucesso,
                    clientSecret: clientSecret,
                    mensagem: serverMessage,
                    respostaCompleta: response
                });
                throw new Error(serverMessage);
            }

            console.log("✅ Checkout criado com sucesso, clientSecret:", clientSecret);

            return {
                sucesso: true,
                clientSecret: clientSecret
            } as StripePaymentIntentResponse;

        } catch (error) {
            console.error("❌ STRIPE API CALL FAILED:", error);
            throw error;
        }
    };

    function onSubmitToGoBack() {
        saveCurrentData().then(() => {
            nextPage("planos");
        });
    }

    const handleCartaoSelect = (isSelected: boolean) => {
        setPaymentMethod(isSelected ? "Cartao" : "");
    };

    const getPaymentMethodText = () => "Cartão de crédito";

    const getPaymentInfoText = () =>
        "Ao clicar em 'Pagar', você será direcionado para uma tela segura onde poderá inserir os dados do seu cartão com total segurança.";

    // Log quando CardElement vai ser renderizado
    useEffect(() => {
        if (paymentMethod === "Cartao") {
            console.log("🔍 CardElement está sendo renderizado - paymentMethod:", paymentMethod);
            setTimeout(() => {
                console.log("🔍 Verificando CardElement após renderização...");
                if (elements) {
                    const cardEl = elements.getElement(CardElement);
                    console.log("🔍 CardElement disponível após renderização:", !!cardEl);
                }
            }, 1000);
        }
    }, [paymentMethod, elements]);

    if (paymentStatus === 'success' && showSuccess) {
        const dadosCliente = useRegisterStore.getState().getDadosCompletos();
        return <ConfirmacaoPagamento email={dadosCliente.email} />;
    }

    return (
        <div style={{ height: '100vh', overflow: 'auto', position: 'relative' }}>
            {paymentStatus === 'processing' && (
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: 'rgba(255, 255, 255, 0.85)',
                        zIndex: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'all'
                    }}
                >
                    <ProcessandoPagamento />
                </div>
            )}
            <S.ContentHeader>
                <S.HeaderTop>
                    <S.LogoToGoBack onClick={onSubmitToGoBack}>
                        <S.BackArrow>‹</S.BackArrow>
                    </S.LogoToGoBack>

                    <S.LogoContainer>
                        <S.LogoLybber src={lybber} alt="Lybber" />
                    </S.LogoContainer>
                </S.HeaderTop>

                <S.Title>Dados de pagamento!</S.Title>
            </S.ContentHeader>

            <S.ContentBody onlyGap>
                <AlertBox
                    type="warning"
                    message={`O plano escolhido foi o ${dadosPlano?.nome} no valor de R$ ${dadosPlano?.preco},00`}
                />

                <S.ContentCheckBox style={{ marginBottom: 30, marginTop: 30 }}>
                    <Checkbox
                        checked={paymentMethod === "Cartao"}
                        onChange={handleCartaoSelect}
                        variant="white"
                    >
                        {getPaymentMethodText()}
                    </Checkbox>
                </S.ContentCheckBox>

                {paymentMethod === "Cartao" && (
                    <>
                        <AlertBox
                            type="warning"
                            message={`Esta é uma assinatura com cobrança recorrente mensal. O valor de R$ ${dadosPlano?.preco},00 será cobrado automaticamente no seu cartão de crédito todo mês. Você pode cancelar a qualquer momento na área 'Minha Conta'. Ao cancelar, a cobrança do mês atual será mantida e as futuras serão interrompidas`}
                        />

                        <div style={{
                            marginBottom: 5,
                            padding: 20,
                            backgroundColor: "#F2F2F2",
                            borderRadius: 8,
                            border: "1px solid #1DC18B",
                            alignItems: 'center',
                            marginTop: 5
                        }}>
                            <div style={{
                                fontSize: 14,
                                fontWeight: 600,
                                marginBottom: 8,
                                color: "#000000",
                                textAlign: 'center'
                            }}>
                                💳 Pagamento Seguro com Cartão
                            </div>
                            <div style={{
                                fontSize: 12,
                                color: "#4F4F4F",
                                textAlign: 'center',
                                lineHeight: '18px'
                            }}>
                                {getPaymentInfoText()}
                            </div>
                        </div>

                        {/* Elemento do cartão Stripe para web */}
                        <div style={{ marginTop: 20 }}>
                            <div
                                style={{
                                    borderRadius: 16,
                                    background: '#FFFFFF',
                                    border: '1px solid #E5E7EB',
                                    padding: 24,
                                    boxShadow: '0 15px 35px rgba(15, 23, 42, 0.08)'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                                    <div style={{ fontSize: 16, fontWeight: 600, color: '#111827' }}>
                                        Detalhes do cartão
                                    </div>
                                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                        {acceptedCardBrands.map((brand) => (
                                            <span
                                                key={brand}
                                                style={{
                                                    fontSize: 11,
                                                    fontWeight: 600,
                                                    textTransform: 'uppercase',
                                                    padding: '4px 8px',
                                                    borderRadius: 6,
                                                    backgroundColor: '#F3F4F6',
                                                    color: '#4B5563',
                                                    letterSpacing: '0.08em'
                                                }}
                                            >
                                                {brand}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ marginTop: 18 }}>
                                    <label style={{ fontSize: 13, fontWeight: 600, color: '#4B5563' }}>
                                        Número do cartão, validade e CVC
                                    </label>
                                    <div
                                        style={{
                                            marginTop: 10,
                                            borderRadius: 12,
                                            border: '1px solid #D1D5DB',
                                            background: '#F9FAFB',
                                            padding: '14px 18px',
                                            transition: 'border-color 0.2s ease'
                                        }}
                                    >
                                        <CardElement
                                            options={cardElementOptions}
                                            onReady={(element) => {
                                                cardElementRef.current = element;
                                                console.log("🔍 CardElement pronto e armazenado na ref");
                                            }}
                                            onFocus={() => {
                                                console.log("🔍 CardElement em foco");
                                            }}
                                        />
                                    </div>
                                </div>

                                <div style={{
                                    marginTop: 14,
                                    display: 'flex',
                                    gap: 8,
                                    alignItems: 'center',
                                    fontSize: 12,
                                    color: '#4B5563'
                                }}>
                                    <span role="img" aria-label="cadeado">🔒</span>
                                    <span>Seus dados são criptografados e protegidos pela Stripe.</span>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {!paymentMethod && (
                    <AlertBox
                        type="info"
                        message="Selecione a opção de cartão de crédito para prosseguir com o pagamento."
                    />
                )}
            </S.ContentBody>

            {paymentMethod && (
                <S.ContentFooter>
                    <ButtonPersonalizado
                        title={isLoading ? "Processando..." : `Pagar R$ ${dadosPlano?.preco},00`}
                        onPress={() => handleProcessPayment()}
                        disabled={isLoading || !stripe}
                        style={{ marginBottom: 20, marginTop: 50 }}
                    />
                </S.ContentFooter>
            )}
        </div>
    );
}

// Componente principal wrapper com Stripe Elements
export default function Pagamento(props: PagamentoProps) {
    return (
        <Elements stripe={stripePromise}>
            <PagamentoContent {...props} />
        </Elements>
    );
}
