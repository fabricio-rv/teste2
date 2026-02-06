import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import type { StripeCardElement, StripeCardElementOptions } from "@stripe/stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useNavigate } from "@tanstack/react-router";
import { Copy, Lock } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { IPagesRegister } from "@/pages/register/Register";
import { CheckoutPixService } from "@/services/api/register/ChecoutPix";
import { ChecarPagamentoPixService } from "@/services/api/register/checarPagamentoPixService";
import {
  PixRegisterService,
  type PixRequest,
  type PixResponse,
} from "@/services/api/register/pixService";
import { httpClientInstance } from "@/services/httpClientInstance";
import { CheckoutCardService } from "@/services/register/CheckoutCard";
import persistenceService from "@/services/register/persistenceService";
import { RegisterService } from "@/services/register/RegisterService";
import { RastreioUsuarioService } from "@/services/register/rastreioUsuarioService";
import { SendEmailUserService } from "@/services/register/SendEmailUserService";
import useRegisterStore from "@/store/registes";
import AlertBox from "@/utils/alertBox";
import Checkbox from "@/utils/checkbox";
import { generateSecurePassword } from "@/utils/generatePassoword";
import { formatNumeroCelular } from "@/utils/validarNumeroCelular";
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

type PaymentStatus = "idle" | "processing" | "success" | "error";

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

const stripeKey = import.meta.env.VITE_PUBLIC_STRIPE_TOKEN_CLIENT;
const stripePromise = loadStripe(stripeKey);

function PagamentoContent({ nextPage, onRegistrationComplete }: PagamentoProps) {
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState("");
  const [nomeTitular, setNomeTitular] = useState("");
  const registerService = new RegisterService(httpClientInstance);
  const sendEmailUserService = new SendEmailUserService(httpClientInstance);
  const checkoutCardService = new CheckoutCardService(httpClientInstance);
  const pixService = new PixRegisterService(httpClientInstance);
  const [isLoading, setIsLoading] = useState(false);
  const [generatingPix, setGeneratingPix] = useState(false);
  const acceptedCardBrands = ["Visa", "Mastercard", "Elo", "Amex"];
  const stripe = useStripe();
  const elements = useElements();
  const cardElementRef = useRef<StripeCardElement | null>(null);
  const confirmarPagamento = new ChecarPagamentoPixService(httpClientInstance);
  const checkoutPixService = new CheckoutPixService(httpClientInstance);
  const [copied, setCopied] = useState(false);
  const [pixData, setPixData] = useState<PixResponse | null>(null);

  useEffect(() => {
    return () => {
      cardElementRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (paymentMethod !== "Cartao") {
      cardElementRef.current = null;
    }

    if (paymentMethod !== "pix") {
      setPixData(null);
    }
  }, [paymentMethod]);

  const [customerId, setCustomerId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("idle");
  const [showSuccess, setShowSuccess] = useState(false);
  const dadosPlano = useRegisterStore.getState().plano;
  const rastreioUsuarioService = new RastreioUsuarioService(httpClientInstance);

  const { watch, setValue } = useForm<FormData>();

  const watchedFields = watch();

  const loadSavedData = useCallback(async () => {
    try {
      const savedProgress = await persistenceService.loadProgress();
      if (savedProgress?.formData.pagamento) {
        const {
          paymentMethod: savedPaymentMethod,
          nomeTitular: savedNomeTitular,
          cpfDoCartao,
        } = savedProgress.formData.pagamento;
        if (savedPaymentMethod) setPaymentMethod(savedPaymentMethod);
        if (savedNomeTitular) setNomeTitular(savedNomeTitular);
        if (cpfDoCartao) setValue("cpfDoCartao", cpfDoCartao);
      }
    } catch (error) {
      console.error("Erro ao carregar dados salvos do Pagamento:", error);
    }
  }, [setValue]);

  const saveCurrentData = useCallback(async () => {
    try {
      const currentFormValues = watchedFields;
      const pagamentoData = {
        paymentMethod,
        nomeTitular,
        cpfDoCartao: currentFormValues.cpfDoCartao || "",
      };

      if (pagamentoData.paymentMethod || pagamentoData.nomeTitular || pagamentoData.cpfDoCartao) {
        const currentProgress = (await persistenceService.loadProgress()) || {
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
      console.error("Erro ao salvar dados do Pagamento:", error);
    }
  }, [nomeTitular, paymentMethod, watchedFields]);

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

  useEffect(() => {
    void loadSavedData();
  }, [loadSavedData]);

  useEffect(() => {
    if (paymentMethod || nomeTitular || watchedFields.cpfDoCartao) {
      void saveCurrentData();
    }
  }, [nomeTitular, paymentMethod, saveCurrentData, watchedFields.cpfDoCartao]);

  const generatePixQRCode = async () => {
    if (!dadosPlano?.priceId) {
      alert("Plano não selecionado. Volte e escolha um plano.");
      return;
    }

    setGeneratingPix(true);

    try {
      const storeData = useRegisterStore.getState().getDadosCompletos();

      let customerIdFromPix: string | undefined = customerId;

      if (!customerIdFromPix) {
        customerIdFromPix = await usuarioPix();

        if (!customerIdFromPix) {
          throw new Error("Não foi possível criar o usuário para pagamento PIX");
        }
      }

      const request: PixRequest = {
        cpfUsuario: storeData.cpf,
        nomeUsuario: storeData.fullName,
        clienteId: "123",
        clienteTipo: "pessoa_fisica",
        nomeCliente: storeData.fullName,
        itens: [
          {
            quantidade: 1,
            nomeProduto: "Plano A",
            valorUnitario: dadosPlano.preco,
            valorTotal: dadosPlano.preco,
          },
        ],
        contexto: "string",
        priceId: dadosPlano.planoId,
        planId: dadosPlano.priceId,
        customerId: customerIdFromPix,
      };

      const pixResponse = await pixService.exec(request);

      if (!pixResponse.sucesso) {
        throw new Error(pixResponse.message || "Erro ao gerar QR Code PIX");
      }

      setPixData(pixResponse);
    } catch (error) {
      console.error("Erro ao gerar PIX:", error);
      setPaymentStatus("error");
      alert(error instanceof Error ? error.message : "Erro ao gerar QR Code PIX");
      setPaymentMethod("");
      setPixData(null);
    } finally {
      setGeneratingPix(false);
    }
  };

  const usuarioPix = async () => {
    await saveCurrentData();

    const store = useRegisterStore.getState();
    const dadosCompletos = store.getDadosCompletos();

    if (!dadosCompletos.fullName || !dadosCompletos.email) {
      alert("Dados incompletos. Complete o cadastro antes de prosseguir com o pagamento.");
      setPaymentStatus("error");
      return;
    }

    if (!dadosCompletos.cpf || dadosCompletos.cpf.length < 11) {
      alert("CPF inválido ou incompleto.");
      setPaymentStatus("error");
      return;
    }

    const storeData = store.getDadosCompletos();

    const registerData = {
      nome: storeData.fullName,
      cpf: storeData.cpf,
      email: storeData.email,
      telefone: storeData.phoneNumber,
      endereco: storeData.endereco,
      atividadesRegistro: storeData.atividadeRegistro,
    };

    try {
      const response = (await registerService.exec(registerData)) as RegisterResponse;
      if (!response?.sucesso || !response.data?.sucesso) {
        console.error("❌ Erro ao criar usuário:", response);
        alert("Erro ao criar usuário. Tente novamente.");
        setPaymentStatus("error");
        return;
      }

      const createdCustomerId = response.data.customerIdStripe;

      if (typeof createdCustomerId !== "string" || !createdCustomerId.startsWith("cus_")) {
        console.error("❌ Backend retornou customerIdStripe inválido:", createdCustomerId);
        alert("❌ Erro no servidor: Customer não foi criado no Stripe.");
        setPaymentStatus("error");
        return;
      }

      setCustomerId(createdCustomerId);
      return createdCustomerId;
    } catch (registerError) {
      console.error("❌ Erro no RegisterService:", registerError);
      const errorMessage =
        registerError instanceof Error ? registerError.message : "Erro desconhecido";
      alert(`Erro no cadastro: ${errorMessage}`);
      setPaymentStatus("error");
      return;
    }
  };

  const handleCopyPixCode = () => {
    if (!pixData?.pixCopiaECola) return;

    navigator.clipboard.writeText(pixData.pixCopiaECola).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handlePixPayment = async () => {
    if (!pixData) {
      await generatePixQRCode();
      return;
    }

    setIsLoading(true);

    try {
      const response = await confirmarPagamento.exec(pixData.transactionId);

      if (response.pagamentoConfirmado) {
        const requestData = {
          priceStripeId: dadosPlano?.priceStripeId || "",
          costumerStripeId: customerId,
          planoId: dadosPlano?.planoId || 0,
          priceId: dadosPlano?.priceId || 0,
        };

        await checkoutPixService.exec(requestData);

        await processPaymentSuccess();
        setPaymentStatus("success");
        setShowSuccess(true);
      } else {
        toast.error(
          "Pagamento não confirmado, realize o pagamento e tente novamente a confirmação",
        );
      }
    } catch (error) {
      console.error("Erro no pagamento PIX:", error);
      setPaymentStatus("error");
      toast.error("Erro ao processar pagamento PIX. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const processPaymentSuccess = async () => {
    const storeData = useRegisterStore.getState().getDadosCompletos();

    if (!storeData.email || !storeData.fullName) {
      alert("Dados incompletos. Entre em contato com o suporte.");
      return;
    }

    const senha = generateSecurePassword({
      length: 8,
      numbers: true,
      symbols: false,
      uppercase: true,
      lowercase: true,
    });

    useRegisterStore.getState().setSenha(senha);

    try {
      const envioEmail = await sendEmailUserService.exec(storeData.email, senha);

      if (envioEmail.sucesso) {
        setShowSuccess(true);

        const phoneNumberFormatted = formatNumeroCelular(storeData.phoneNumber);
        const dadosParaEnviar = {
          nome: storeData.fullName,
          email: storeData.email,
          contato: phoneNumberFormatted,
          tela: "3",
          dataRastreio: new Date(),
          cidade: storeData.endereco.cidade,
          estado: storeData.endereco.estado,
        };

        await rastreioUsuarioService.exec(dadosParaEnviar);

        await clearAllData();

        navigate({
          to: "/auth/primeiro-acesso",
          search: {
            message:
              "Pagamento realizado com sucesso! Use a senha temporária enviada por email para criar sua senha definitiva.",
          },
        });
      } else {
        console.error("❌ Erro ao enviar email:", envioEmail);
        alert(
          "Pagamento realizado, mas houve um erro ao enviar a senha temporária. Entre em contato com o suporte.",
        );
        await clearAllData();
        setShowSuccess(true);
      }
    } catch (error) {
      console.error("Erro no processamento pós-pagamento:", error);
      alert(
        "Pagamento realizado, mas houve um erro no processamento. Entre em contato com o suporte.",
      );
    }
  };

  const processarPagamentoCartaoWeb = async (userId: string) => {
    if (!stripe || !elements) {
      return false;
    }

    const cardElement = cardElementRef.current || elements.getElement(CardElement);

    if (!cardElement) {
      console.error("❌ Elemento do cartão não encontrado antes do processamento");
      alert(
        "Não conseguimos acessar o formulário do cartão. Recarregue a página e tente novamente.",
      );
      setPaymentStatus("error");
      return false;
    }

    setIsLoading(true);
    setPaymentStatus("processing");

    try {
      const storeData = useRegisterStore.getState().getDadosCompletos();

      if (!storeData.email || !storeData.fullName) {
        alert("Dados incompletos para processar o pagamento.");
        setPaymentStatus("error");
        return false;
      }

      const paymentIntentResult = await createPaymentIntentOnServer(userId);

      if (!paymentIntentResult?.clientSecret) {
        console.error("❌ CLIENT SECRET INVÁLIDO OU NÃO ENCONTRADO");
        alert("Erro ao inicializar o pagamento. Tente novamente.");
        setPaymentStatus("error");
        return false;
      }

      const billingDetails = {
        name: nomeTitular || storeData.fullName,
        email: storeData.email,
        phone: storeData.phoneNumber,
        address: {
          city: storeData.endereco?.cidade || "",
          country: "BR",
          line1: storeData.endereco
            ? `${storeData.endereco.logradouro}, ${storeData.endereco.numero}`
            : "",
          postal_code: storeData.endereco?.cep?.replace(/[^0-9]/g, "") || "",
          state: storeData.endereco?.estado || "",
        },
      };

      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
        paymentIntentResult.clientSecret,
        {
          payment_method: {
            card: cardElement,
            billing_details: billingDetails,
          },
        },
      );

      if (stripeError) {
        console.error("❌ Erro no pagamento:", stripeError);
        alert(`Erro ao processar pagamento: ${stripeError.message}`);
        setPaymentStatus("error");
        return false;
      }

      if (paymentIntent?.status === "succeeded") {
        setPaymentStatus("success");
        await processPaymentSuccess();
        return true;
      }

      return false;
    } catch (err) {
      console.error("❌ Erro geral no processamento do pagamento:", err);

      if (err instanceof Error) {
        if (err.message.includes("Elemento do cartão não encontrado")) {
          alert(
            "O formulário de pagamento não está disponível. Por favor, recarregue a página e tente novamente.",
          );
        } else if (err.message.includes("Customer ID inválido")) {
          alert("Erro na identificação do cliente. Por favor, comece o cadastro novamente.");
        } else if (err.message.includes("Cliente não encontrado")) {
          alert("Cliente não encontrado. Por favor, verifique seus dados e tente novamente.");
        } else {
          alert(`Erro no pagamento: ${err.message}`);
        }
      } else {
        alert("Ocorreu um erro durante o pagamento. Tente novamente.");
      }

      setPaymentStatus("error");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleProcessPayment = async () => {
    if (paymentMethod === "cartao") {
      setPaymentStatus("processing");
    }

    await saveCurrentData();

    const store = useRegisterStore.getState();
    const dadosCompletos = store.getDadosCompletos();

    if (!dadosCompletos.fullName || !dadosCompletos.email) {
      alert("Dados incompletos. Complete o cadastro antes de prosseguir com o pagamento.");
      setPaymentStatus("error");
      return;
    }

    if (!dadosCompletos.cpf || dadosCompletos.cpf.length < 11) {
      alert("CPF inválido ou incompleto.");
      setPaymentStatus("error");
      return;
    }

    const storeData = store.getDadosCompletos();

    const registerData = {
      nome: storeData.fullName,
      cpf: storeData.cpf,
      email: storeData.email,
      telefone: storeData.phoneNumber,
      endereco: storeData.endereco,
      atividadesRegistro: storeData.atividadeRegistro,
    };
    if (customerId) {
      await processarPagamentoCartaoWeb(customerId);
    } else {
      try {
        const response = (await registerService.exec(registerData)) as RegisterResponse;
        if (!response?.sucesso || !response.data?.sucesso) {
          console.error("❌ Erro ao criar usuário:", response);
          alert("Erro ao criar usuário. Tente novamente.");
          setPaymentStatus("error");
          return;
        }

        const createdCustomerId = response.data.customerIdStripe;

        if (typeof createdCustomerId !== "string" || !createdCustomerId.startsWith("cus_")) {
          console.error("❌ Backend retornou customerIdStripe inválido:", createdCustomerId);
          alert("❌ Erro no servidor: Customer não foi criado no Stripe.");
          setPaymentStatus("error");
          return;
        }

        setCustomerId(createdCustomerId);

        await processarPagamentoCartaoWeb(createdCustomerId);
      } catch (registerError) {
        console.error("❌ Erro no RegisterService:", registerError);
        const errorMessage =
          registerError instanceof Error ? registerError.message : "Erro desconhecido";
        alert(`Erro no cadastro: ${errorMessage}`);
        setPaymentStatus("error");
        return;
      }
    }
  };

  const clearAllData = async () => {
    try {
      useRegisterStore.getState().clearStore();
      await persistenceService.clearProgress();
      onRegistrationComplete?.();
    } catch (error) {
      console.error("Erro ao limpar dados após pagamento:", error);
    }
  };

  const createPaymentIntentOnServer = async (
    customerStripeId?: string,
  ): Promise<StripePaymentIntentResponse> => {
    try {
      const finalCustomerId = customerStripeId || customerId || "";

      if (!finalCustomerId || finalCustomerId === "string" || !finalCustomerId.startsWith("cus_")) {
        console.error("❌ INVALID CUSTOMER ID:", finalCustomerId);
        throw new Error(`Customer ID inválido: ${finalCustomerId}`);
      }

      const requestData = {
        priceStripeId: dadosPlano?.priceStripeId || "",
        costumerStripeId: finalCustomerId,
        planoId: dadosPlano?.planoId || 0,
        priceId: dadosPlano?.priceId || 0,
        paymentMethod: "card",
        setup_future_usage: "on_session",
      };

      const checkoutResponse = (await checkoutCardService.exec(requestData)) as
        | {
            successo?: boolean;
            sucesso?: boolean;
            clientSecret?: string;
            data?: {
              clientSecret?: string;
              ClientSecret?: string;
              mensagem?: string;
              message?: string;
            };
            mensagem?: string;
          }
        | undefined;

      const isSuccess = checkoutResponse?.successo === true || checkoutResponse?.sucesso === true;

      const clientSecret =
        checkoutResponse?.data?.clientSecret ||
        checkoutResponse?.clientSecret ||
        checkoutResponse?.data?.ClientSecret;

      if (!isSuccess || !clientSecret) {
        const serverMessage =
          checkoutResponse?.data?.mensagem ||
          checkoutResponse?.mensagem ||
          checkoutResponse?.data?.message ||
          "Erro na API do servidor ao criar checkout";
        console.error("❌ Checkout falhou:", {
          successo: checkoutResponse?.successo,
          sucesso: checkoutResponse?.sucesso,
          clientSecret: clientSecret,
          mensagem: serverMessage,
          respostaCompleta: checkoutResponse,
        });
        throw new Error(serverMessage);
      }

      return {
        sucesso: true,
        clientSecret: clientSecret,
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
    setPaymentMethod(isSelected ? "cartao" : "");
  };

  const handlePixSelect = (isSelected: boolean) => {
    if (isSelected) {
      setPaymentMethod("pix");
      generatePixQRCode();
    } else {
      setPaymentMethod("");
      setPixData(null);
    }
  };

  if (paymentStatus === "success" && showSuccess) {
    const dadosCliente = useRegisterStore.getState().getDadosCompletos();
    return <ConfirmacaoPagamento email={dadosCliente.email} />;
  }

  return (
    <S.PaymentWrapper>
      {paymentStatus === "processing" && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm">
          <ProcessandoPagamento />
        </div>
      )}

      <S.ContentHeader>
        <S.HeaderTop>
          <S.LogoToGoBack onClick={onSubmitToGoBack}>
            <S.BackArrow>‹</S.BackArrow>
          </S.LogoToGoBack>
        </S.HeaderTop>

        <S.Title>Dados de pagamento!</S.Title>
      </S.ContentHeader>

      <S.ContentBody>
        <AlertBox
          type="warning"
          message={`O plano escolhido foi o ${dadosPlano?.nome} no valor de R$ ${dadosPlano?.preco},00`}
        />

        <S.ContentCheckBox style={{ marginBottom: 30, marginTop: 30 }}>
          <Checkbox
            checked={paymentMethod === "cartao"}
            onChange={handleCartaoSelect}
            variant="white"
          >
            <div className="flex items-center gap-2">Cartão de crédito</div>
          </Checkbox>

          <Checkbox checked={paymentMethod === "pix"} onChange={handlePixSelect} variant="white">
            <div className="flex items-center gap-2">Pix</div>
          </Checkbox>
        </S.ContentCheckBox>

        {paymentMethod === "cartao" && (
          <>
            <AlertBox
              type="warning"
              message={`Esta é uma assinatura com cobrança recorrente mensal. O valor de R$ ${dadosPlano?.preco},00 será cobrado automaticamente no seu cartão de crédito todo mês. Você pode cancelar a qualquer momento na área 'Minha Conta'. Ao cancelar, a cobrança do mês atual será mantida e as futuras serão interrompidas`}
            />

            <div className="mt-5">
              <Card className="border-border/50 shadow-sm">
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
                        onFocus={() => {}}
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
          </>
        )}

        {paymentMethod === "pix" && (
          <div className="mt-5">
            <Card className="border-border/50 shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <CardTitle className="text-base font-semibold text-foreground font-['Montserrat',sans-serif]">
                    Pagamento via PIX
                  </CardTitle>
                  {generatingPix && (
                    <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                      Gerando QR Code...
                    </div>
                  )}
                  {pixData && !generatingPix && (
                    <div className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                      Aguardando pagamento...
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {generatingPix ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                    <p className="text-muted-foreground">Gerando QR Code PIX...</p>
                  </div>
                ) : pixData ? (
                  <>
                    <div className="flex flex-col items-center space-y-4">
                      <div className="p-4 bg-white rounded-lg border border-border">
                        <img
                          src={pixData.qrCodeImageUrl}
                          alt="QR Code PIX"
                          className="w-48 h-48 mx-auto"
                          onError={(e) => {
                            console.error("Erro ao carregar QR Code:", e);
                            e.currentTarget.src =
                              "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=ERRO_AO_CARREGAR_QRCODE";
                          }}
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="pix-code-textarea"
                          className="text-sm font-semibold text-muted-foreground font-['Montserrat',sans-serif]"
                        >
                          Código PIX (copia e cola)
                        </label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCopyPixCode}
                          className="gap-2"
                          disabled={!pixData.pixCopiaECola}
                        >
                          <Copy className="h-3.5 w-3.5" />
                          {copied ? "Copiado!" : "Copiar código"}
                        </Button>
                      </div>
                      <div className="p-3 bg-muted/50 rounded-lg border border-input">
                        <textarea
                          id="pix-code-textarea"
                          readOnly
                          value={pixData.pixCopiaECola || "Código PIX não disponível"}
                          className="w-full text-sm bg-transparent border-none outline-none font-mono text-foreground resize-none"
                          rows={3}
                        />
                      </div>
                    </div>

                    <AlertBox
                      type="info"
                      message="Após realizar o pagamento, clique no botão 'Confirmar Pagamento' abaixo para prosseguir com o cadastro."
                    />
                  </>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">
                      Clique em "Gerar QR Code PIX" para criar seu código de pagamento.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {!paymentMethod && (
          <AlertBox
            type="info"
            message="Selecione a opção de cartão de crédito ou pix para prosseguir com o pagamento."
          />
        )}
      </S.ContentBody>

      {paymentMethod === "pix" && (
        <S.ContentFooter>
          <Button
            onClick={() => handlePixPayment()}
            disabled={isLoading || generatingPix}
            className="w-full h-11 text-base font-semibold font-['Montserrat',sans-serif] mt-3 mb-3"
            size="lg"
          >
            {generatingPix
              ? "Gerando QR Code..."
              : pixData
                ? `Confirmar Pagamento PIX - R$ ${dadosPlano?.preco},00`
                : `Gerar QR Code PIX - R$ ${dadosPlano?.preco},00`}
          </Button>
        </S.ContentFooter>
      )}

      {paymentMethod === "cartao" && (
        <S.ContentFooter>
          <Button
            onClick={() => handleProcessPayment()}
            disabled={isLoading}
            className="w-full h-11 text-base font-semibold font-['Montserrat',sans-serif] mt-3 mb-3"
            size="lg"
          >
            {isLoading ? "Processando..." : `Pagar R$ ${dadosPlano?.preco},00`}
          </Button>
        </S.ContentFooter>
      )}
    </S.PaymentWrapper>
  );
}

export default function Pagamento(props: PagamentoProps) {
  return (
    <Elements stripe={stripePromise}>
      <PagamentoContent {...props} />
    </Elements>
  );
}
