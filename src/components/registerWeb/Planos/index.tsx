
import { useEffect, useState } from "react";
import { IoIosCheckmark } from "react-icons/io";
import lybber from "../../../assets/LogoLarge.png";
import { httpClientInstance } from "../../../services/httpClientInstance";
import persistenceService from "../../../services/register/persistenceService";
import { Plano, PlanosService } from "../../../services/register/PlanosService";
import { RastreioUsuarioService } from "../../../services/register/rastreioUsuarioService";
import useRegisterStore from "../../../store/registes";
import { formatNumeroCelular } from "../../../utils/validarNumeroCelular";
import * as S from "./styles";
import { IPagesRegisterWeb } from "@/pages/registerWeb/RegisterWeb";

type PlanosProps = {
    nextPage: (page_id: IPagesRegisterWeb) => void;
    onRegistrationComplete?: () => void;
};

export default function Planos({ nextPage }: PlanosProps) {
    const [selectedPlan, setSelectedPlan] = useState<Plano | null>(null);
    const [loading, setLoading] = useState(false);
    const [listaDePlanos, setListaDePlanos] = useState<Plano[]>([]);
    const rastreioUsuarioService = new RastreioUsuarioService(httpClientInstance);
    const storeData = useRegisterStore.getState().getDadosCompletos();
    const planosService = new PlanosService(httpClientInstance);

    useEffect(() => {
        loadSavedData();
    }, []);

    useEffect(() => {
        if (selectedPlan) {
            saveCurrentData();
        }
    }, [selectedPlan]);

    useEffect(() => {
        return () => {
            saveCurrentData();
        };
    }, []);

    const loadSavedData = async () => {
        try {
            const buscarPlanos = async () => {
                try {
                    const resposta = await planosService.exec();
                    setListaDePlanos(resposta.data);

                    const savedProgress = await persistenceService.loadProgress();

                    if (savedProgress?.formData.planos?.planoSelecionado) {
                        const planoSalvo = savedProgress.formData.planos.planoSelecionado;
                        const planoSelecionado = resposta.data.find(plano =>
                            plano.id === planoSalvo.planoId
                        );

                        if (planoSelecionado) {
                            setSelectedPlan(planoSelecionado);
                            useRegisterStore.getState().setPlano(planoSalvo);
                        }
                    } else {
                        const storePlano = useRegisterStore.getState().plano;
                        if (storePlano && storePlano.planoId) {
                            const planoSelecionado = resposta.data.find(plano =>
                                plano.id === storePlano.planoId
                            );
                            if (planoSelecionado) {
                                setSelectedPlan(planoSelecionado);
                            }
                        }
                    }
                } catch (error) {
                    console.error("Erro ao buscar planos:", error);
                }
            };

            buscarPlanos();
        } catch (error) {
            console.error('Erro ao carregar dados salvos do Planos:', error);
        }
    };

    const saveCurrentData = async () => {
        try {
            if (selectedPlan) {
                const planoData = {
                    planoSelecionado: {
                        priceStripeId: selectedPlan.prices[0]?.priceIdStripe || "",
                        planoId: selectedPlan.id,
                        priceId: selectedPlan.prices[0]?.id || 0,
                        nome: selectedPlan.nome,
                        preco: selectedPlan.prices[0]?.preco || 0
                    }
                };

                const currentProgress = await persistenceService.loadProgress() || {
                    currentPage: "planos",
                    formData: {},
                    timestamp: Date.now(),
                };

                const updatedProgress = {
                    ...currentProgress,
                    formData: {
                        ...currentProgress.formData,
                        planos: planoData,
                    },
                    timestamp: Date.now(),
                };

                await persistenceService.saveProgress(updatedProgress);
            }
        } catch (error) {
            console.error('Erro ao salvar dados do Planos:', error);
        }
    };

    const enviarDadosParaServidor = async () => {
        try {
            const phoneNumberFormatted = formatNumeroCelular(storeData.phoneNumber);

            const dadosParaEnviar = {
                nome: storeData.fullName,
                email: storeData.email,
                contato: phoneNumberFormatted,
                tela: "2",
                dataRastreio: new Date(),
                cidade: storeData.endereco.cidade,
                estado: storeData.endereco.estado
            };

            await rastreioUsuarioService.exec(dadosParaEnviar);

            return true;
        } catch (error) {
            console.error('Erro ao enviar dados para o servidor:', error);
            throw error;
        }
    };

    async function handleSelectPlan(plan: Plano) {
        if (loading) return;

        setLoading(true);
        setSelectedPlan(plan);

        try {
            const planoData = {
                priceStripeId: plan.prices[0]?.priceIdStripe || "",
                planoId: plan.prices[0]?.planoId || plan.id,
                priceId: plan.prices[0]?.id || 0,
                nome: plan.nome as "Lybber Gestor" | "Lybber Pro" | "Lybber Global",
                preco: plan.prices[0]?.preco || 0
            };

            useRegisterStore.getState().setPlano(planoData);

            await saveCurrentData();

            await enviarDadosParaServidor();

            setTimeout(() => {
                setLoading(false);
                nextPage("pagamentoDoPlano");
            }, 1000);

        } catch (error) {
            console.error("Erro ao processar plano:", error);
            setLoading(false);
            alert("Erro ao selecionar o plano. Tente novamente.");
        }
    }

    function onSubmitToGoBack() {
        saveCurrentData().then(() => {
            nextPage("step2");
        });
    }

    const formatCurrency = (value: number) => {
        return value.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 2
        });
    };

    return (
        <>
            <S.ContentHeader>
                <S.HeaderTop>
                    <S.LogoToGoBack onClick={onSubmitToGoBack}>
                        <S.BackArrow>‹</S.BackArrow>
                    </S.LogoToGoBack>

                    <S.LogoContainer>
                        <S.LogoLybber src={lybber} alt="Lybber" />
                    </S.LogoContainer>
                </S.HeaderTop>

                <S.Title>Escolha seu plano!</S.Title>
            </S.ContentHeader>

            <S.ContentBody>
                <S.PlansContainer>
                    {listaDePlanos.map((plano) => {
                        const isSelected = selectedPlan?.id === plano.id;

                        return (
                            <S.PlanCard key={plano.id} selected={isSelected}>
                                <S.PlanHeader>
                                    <S.PlanTitle>{plano.nome}</S.PlanTitle>
                                    <S.PlanSubtitle>{plano.descricao}</S.PlanSubtitle>
                                </S.PlanHeader>

                                <S.PlanPrice>
                                    <S.PriceContainer>
                                        <S.PlanPriceValue>
                                            {plano.prices && plano.prices.length > 0 ?
                                                formatCurrency(plano.prices[0].preco) :
                                                formatCurrency(0)}
                                        </S.PlanPriceValue>
                                        <S.PlanPriceMonth>/mês</S.PlanPriceMonth>
                                    </S.PriceContainer>
                                </S.PlanPrice>

                                <S.PlanFeatures>
                                    {plano.spans.map((feature, index) => (
                                        <S.FeatureItem key={index}>
                                            <IoIosCheckmark size={16} color="#22c55e" />
                                            <S.FeatureText>{feature}</S.FeatureText>
                                        </S.FeatureItem>
                                    ))}
                                </S.PlanFeatures>

                                <S.SelectButton
                                    selected={isSelected}
                                    onClick={() => handleSelectPlan(plano)}
                                    disabled={loading}
                                >
                                    {loading && isSelected ? (
                                        <div>Carregando...</div>
                                    ) : (
                                        <S.ButtonText>
                                            {isSelected ? "Selecionado" : "Selecionar"}
                                        </S.ButtonText>
                                    )}
                                </S.SelectButton>
                            </S.PlanCard>
                        );
                    })}
                </S.PlansContainer>
            </S.ContentBody>
        </>
    );
}