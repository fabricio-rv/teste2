import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import ScreenChangePasswordFirstAccess from "@/components/registerWeb/changePasswordFirstAccess";
import OpenBusiness from "@/components/registerWeb/openBusiness";
import RegisterBusiness from "@/components/registerWeb/RegisterBusiness";
import AtividadeNaoRealizada from "../../components/registerWeb/AtividadeNaoRealizada";
import Pagamento from "../../components/registerWeb/Pagamento";
import Planos from "../../components/registerWeb/Planos";
import Step2 from "../../components/registerWeb/Step2";
import Step3 from "../../components/registerWeb/Step3";
import Step1 from "../../components/registerWeb/step1/step1";
import persistenceService, {
  type RegisterProgress,
} from "../../services/register/persistenceService";
import useRegisterStore from "../../store/registes";
import * as S from "./styles";

const pages = {
  registerBusisness: RegisterBusiness,
  openBusines: OpenBusiness,
  step1: Step1,
  step2: Step2,
  step3: Step3,
  planos: Planos,
  pagamentoDoPlano: Pagamento,
  atividadeNaoRealizada: AtividadeNaoRealizada,
  screenChangePasswordFirstAccess: ScreenChangePasswordFirstAccess,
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

  const saveCurrentProgress = useCallback(async () => {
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
  }, [page]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      saveCurrentProgress();
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [saveCurrentProgress]);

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

  function nextPage(page_id: string) {
    setPage(page_id as IPagesRegisterWeb);
    setTimeout(saveCurrentProgress, 100);
  }

  const handleBackPress = useCallback(() => {
    const currentIndex = pageArray.indexOf(page);
    if (currentIndex > 0) {
      setPage(pageArray[currentIndex - 1]);
    } else {
      navigate({ to: "/auth/login" });
    }
  }, [page, navigate, pageArray]);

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
