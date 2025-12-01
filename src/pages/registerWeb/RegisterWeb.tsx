import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AtividadeNaoRealizada from "../../components/registerWeb/AtividadeNaoRealizada";
import Pagamento from "../../components/registerWeb/Pagamento";
import Planos from "../../components/registerWeb/Planos";
import Step2 from "../../components/registerWeb/Step2";
import Step3 from "../../components/registerWeb/Step3";
import Step1 from "../../components/registerWeb/step1/step1";
import persistenceService, { RegisterProgress } from "../../services/register/persistenceService";
import useRegisterStore from "../../store/registes";
import * as S from "./styles";
import RegisterBusiness from "@/components/registerWeb/RegisterBusiness";
import OpenBusiness from "@/components/registerWeb/openBusiness";
import ScreenChangePasswordFirstAccess from "@/components/registerWeb/changePasswordFirstAccess";

const pages = {
    step1: Step1,
    step3: Step3,
    step2: Step2,
    atividadeNaoRealizada: AtividadeNaoRealizada,
    planos: Planos,
    pagamentoDoPlano: Pagamento,
    screenChangePasswordFirstAccess: ScreenChangePasswordFirstAccess,
    registerBusisness: RegisterBusiness,
    openBusines: OpenBusiness,
    //trocaDeContador: TrocaDeContador
};

export type IPagesRegisterWeb = keyof typeof pages;

export default function RegisterWeb() {
    const navigate = useNavigate();
    const [page, setPage] = useState<IPagesRegisterWeb>("registerBusisness");

    const pageArray = Object.keys(pages) as IPagesRegisterWeb[];
    const CurrentPage = pages[page];

    // useEffect(() => {
    //     loadSavedProgress();
        
    // }, []);

    useEffect(() => {
        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            saveCurrentProgress();
            event.preventDefault();
            event.returnValue = "";
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [page]);

    // const loadSavedProgress = async () => {
    //     try {
    //         const savedProgress = await persistenceService.loadProgress();

    //         if (savedProgress && persistenceService.isProgressRecent(savedProgress)) {
    //             const store = useRegisterStore.getState();
    //             if (savedProgress.formData.step1) {
    //                 store.setFullName(savedProgress.formData.step1.fullName);
    //                 store.setEmail(savedProgress.formData.step1.email);
    //                 store.setPhoneNumber(savedProgress.formData.step1.phoneNumber);
    //                 store.setCPF(savedProgress.formData.step1.cpf);
    //             }

    //             if (savedProgress.formData.step2) {
    //                 store.setAtividadeRegistro(savedProgress.formData.step2.atividadeRegistro);
    //             }

    //             if (savedProgress.formData.step3) {
    //                 store.setEndereco(savedProgress.formData.step3);
    //             }

    //             if (savedProgress.formData.planos) {
    //                 store.setPlano(savedProgress.formData.planos.planoSelecionado);
    //             }

    //             setPage(savedProgress.currentPage as IPagesRegister);
    //         }
    //     } catch (error) {
    //         console.error("Erro ao carregar progresso salvo:", error);
    //     }
    // };

    const saveCurrentProgress = async () => {
        try {
            const store = useRegisterStore.getState();
            const currentData = store.getDadosCompletos();

            const progress: RegisterProgress = {
                currentPage: page,
                formData: {
                    step1: {
                        fullName: currentData.fullName,
                        email: currentData.email,
                        phoneNumber: currentData.phoneNumber,
                        cpf: currentData.cpf,
                    },
                    step2: currentData.atividadeRegistro
                        ? {
                            atividadeRegistro: currentData.atividadeRegistro,
                        }
                        : undefined,
                    step3: currentData.endereco.cep ? currentData.endereco : undefined,
                    planos: currentData.plano
                        ? {
                            planoSelecionado: currentData.plano,
                        }
                        : undefined,
                    pagamento: undefined,
                },
                timestamp: Date.now(),
            };

            await persistenceService.saveProgress(progress);
        } catch (error) {
            console.error("Erro ao salvar progresso:", error);
        }
    };

    function nextPage(page_id: string) {
        setPage(page_id as IPagesRegisterWeb);
        setTimeout(saveCurrentProgress, 100);
    }

    const handleBackPress = useCallback(() => {
        const currentIndex = pageArray.indexOf(page);
        if (currentIndex > 0) {
            setPage(pageArray[currentIndex - 1]);
        } else {
            navigate("/login");
        }
    }, [page, navigate]);

    const handleRegistrationComplete = () => {
        persistenceService.clearProgress();
        useRegisterStore.getState().clearStore();
    };

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                handleBackPress();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [handleBackPress]);

    return (
        <S.FullScreen backgroundColor="BLACK" type="Form">
            <S.Container>
                <CurrentPage nextPage={nextPage} onRegistrationComplete={handleRegistrationComplete} />
            </S.Container>
        </S.FullScreen>
    );
}