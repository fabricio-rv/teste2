import { Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import Logo from "@/assets/LogoLarge.png";
import PagamentoSemRegistro from "@/components/register/PagamentoSemRegistro";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import AtividadeNaoRealizada from "../../components/register/AtividadeNaoRealizada";
import ScreenChangePasswordFirstAccess from "../../components/register/changePasswordFirstAccess";
import Pagamento from "../../components/register/Pagamento";
import Planos from "../../components/register/Planos";
import Step2 from "../../components/register/Step2";
import Step3 from "../../components/register/Step3";
import Step1 from "../../components/register/step1/step1";
import persistenceService, {
  type RegisterProgress,
} from "../../services/register/persistenceService";
import useRegisterStore from "../../store/registes";

const pages = {
  step1: Step1,
  step2: Step2,
  step3: Step3,
  planos: Planos,
  pagamentoDoPlano: Pagamento,
  pagamentoSemRegistro: PagamentoSemRegistro,
  atividadeNaoRealizada: AtividadeNaoRealizada,
  screenChangePasswordFirstAccess: ScreenChangePasswordFirstAccess,
};

export type IPagesRegister = keyof typeof pages;

export default function Register() {
  const navigate = useNavigate();
  const [page, setPage] = useState<IPagesRegister>("step1");

  const pageArray = Object.keys(pages) as IPagesRegister[];
  const CurrentPage = pages[page];

  const steps = useMemo(
    () => [
      { key: "step1" as IPagesRegister, label: "Dados pessoais" },
      { key: "step2" as IPagesRegister, label: "Atividade" },
      { key: "step3" as IPagesRegister, label: "Endereço" },
      { key: "planos" as IPagesRegister, label: "Plano" },
      { key: "pagamentoDoPlano" as IPagesRegister, label: "Pagamento" },
    ],
    [],
  );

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
    setPage(page_id as IPagesRegister);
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

  const currentStepIndex = steps.findIndex((s) => s.key === page);

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 to-background">
      <header className="border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-gradient-to-r from-secondary to-primary p-3">
              <img src={Logo} alt="Lybber" className="h-7 w-auto" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Abertura de conta
              </p>
              <p className="text-sm font-semibold text-foreground">Fluxo guiado</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={handleBackPress}
            className="text-sm border-border text-foreground hover:bg-muted"
          >
            Voltar
          </Button>
        </div>
      </header>

      <main className="container mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">
            {currentStepIndex + 1}/{steps.length} · {steps[currentStepIndex]?.label ?? "Cadastro"}
          </p>
          <h1 className="text-3xl font-bold text-foreground">Abra sua conta Lybber</h1>
          <p className="text-muted-foreground">
            Complete os passos para iniciar sua jornada com a Lybber. Levamos só alguns minutos.
          </p>
          <div className="flex items-center gap-3 pt-2">
            {steps.map((step, idx) => {
              const isActive = idx === currentStepIndex;
              const isCompleted = idx < currentStepIndex;
              const barColor = isActive ? "bg-primary" : isCompleted ? "bg-primary/50" : "bg-muted";
              return (
                <div key={step.key} className="flex items-center gap-2">
                  <div className={`h-2 w-10 rounded-full transition-colors ${barColor}`} />
                  {idx < steps.length - 1 && <Separator orientation="vertical" className="h-6" />}
                </div>
              );
            })}
          </div>
        </div>

        <div className={`grid gap-6 ${page === "planos" ? "lg:grid-cols-1" : "lg:grid-cols-2"}`}>
          <Card className={`shadow-sm ${page === "planos" ? "lg:col-span-1" : ""}`}>
            <CardContent className="p-6 overflow-visible">
              <CurrentPage
                nextPage={nextPage}
                onRegistrationComplete={handleRegistrationComplete}
              />
            </CardContent>
          </Card>

          {page !== "planos" && (
            <Card className="shadow-sm h-full bg-card/60">
              <CardHeader>
                <CardTitle className="text-2xl text-primary">Boas-vindas!</CardTitle>
                <CardDescription className="text-base text-foreground">
                  Sua empresa começa aqui. A cada etapa, salvamos seu progresso para você continuar
                  de onde parou.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-muted-foreground">
                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="font-medium text-foreground">Dicas rápidas</p>
                  <ul className="mt-3 space-y-2 text-sm">
                    <li>• Tenha documentos pessoais em mãos.</li>
                    <li>• Revise seus dados antes de avançar.</li>
                    <li>• Em caso de dúvida, nosso suporte está online.</li>
                  </ul>
                </div>
                <div className="rounded-lg border border-dashed border-muted/70 bg-background/60 p-4 text-sm">
                  <p className="text-foreground font-medium">Já tem uma conta?</p>
                  <p className="text-muted-foreground mb-3">
                    Acesse para acompanhar seus serviços e dados.
                  </p>
                  <Button
                    variant="outline"
                    className="w-full border-primary text-primary hover:bg-primary/10"
                    asChild
                  >
                    <Link to="/auth/login">Ir para login</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
