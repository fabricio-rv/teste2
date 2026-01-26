import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Calculator, Edit2, Settings, Users } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/consulta-nf-boleto/Alert-dialog";
import { useProlaborenIcial } from "@/components/pro-labore/useProlaboreInicial";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export type ProlaboreStep = "main" | "step1" | "step2" | "step3" | "step4" | "step5";

export function ProLaborePage() {
  const [step, setStep] = useState<ProlaboreStep>("main");
  const [showNoSocioModal, setShowNoSocioModal] = useState(false);
  const navigate = useNavigate();

  const { temsocio } = useProlaborenIcial();

  const handleBack = () => {
    if (step !== "main") {
      setStep("main");
    } else {
      navigate({ to: "/dashboard" });
    }
  };

  const handleCalculateProlabore = () => {
    if (!temsocio) {
      setShowNoSocioModal(true);
    } else {
      // Implementar navegação para cálculo
      // navigate({ to: '/pro-labore/calcular' });
    }
  };

  const handleConfiguracaoAutomacaoProlabore = () => {
    if (!temsocio) {
      setShowNoSocioModal(true);
    } else {
      // navigate({ to: '/pro-labore/configuracao' });
    }
  };

  const handleEditarSocioProlabore = () => {
    if (!temsocio) {
      setShowNoSocioModal(true);
    } else {
      // navigate({ to: '/pro-labore/editar-socios' });
    }
  };

  if (step !== "main") {
    // Para os outros steps, você pode criar páginas separadas
    // ou implementar os componentes aqui
    return (
      <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background">
        <div className="container mx-auto px-4 py-8">
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={handleBack} className="h-8 w-8">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <CardTitle className="text-2xl">
                    {step === "step1"
                      ? "Registrar Sócio(s)"
                      : step === "step2"
                        ? "Calcular Pró-Labore"
                        : step === "step3"
                          ? "Documentos Pró-Labore"
                          : step === "step4"
                            ? "Configuração da Automação"
                            : "Alterar Dados do(s) Sócio(s)"}
                  </CardTitle>
                  <CardDescription>
                    {step === "step1"
                      ? "Cadastre os sócios e suas participações"
                      : step === "step2"
                        ? "Calcule o valor do pró-labore"
                        : step === "step3"
                          ? "Gere documentos de pró-labore"
                          : step === "step4"
                            ? "Configure a automação dos cálculos"
                            : "Edite informações dos sócios cadastrados"}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <Button variant="ghost" onClick={() => navigate({ to: "/dashboard" })} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Voltar para o dashboard
          </Button>
        </header>

        {/* Main Content */}
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-primary/10">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <div>
                <CardTitle className="text-3xl font-bold">Pró-Labore</CardTitle>
                <CardDescription>Gerencie o pró-labore dos sócios da sua empresa</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
              <Button
                variant="outline"
                className="h-32 flex flex-col items-center justify-center gap-3 hover:bg-primary/5 transition-colors border-2"
                onClick={() => {
                  // Navegação para cadastro de sócios
                  navigate({ to: "/pro-labore/registrar-socio" });
                }}
              >
                <Users className="h-10 w-10 text-primary" />
                <div className="text-center">
                  <p className="font-semibold text-lg">Registrar Sócio(s)</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Cadastre os sócios da sua empresa
                  </p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-32 flex flex-col items-center justify-center gap-3 hover:bg-primary/5 transition-colors border-2"
                onClick={handleCalculateProlabore}
                disabled={!temsocio}
              >
                <Calculator className="h-10 w-10 text-primary" />
                <div className="text-center">
                  <p className="font-semibold text-lg">Calcular Pró-Labore</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Calcule o valor do pró-labore dos sócios
                  </p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-32 flex flex-col items-center justify-center gap-3 hover:bg-primary/5 transition-colors border-2"
                onClick={handleConfiguracaoAutomacaoProlabore}
                disabled={!temsocio}
              >
                <Settings className="h-10 w-10 text-primary" />
                <div className="text-center">
                  <p className="font-semibold text-lg">Configuração da Automação</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Configure a automação do pró-labore
                  </p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-32 flex flex-col items-center justify-center gap-3 hover:bg-primary/5 transition-colors border-2"
                onClick={handleEditarSocioProlabore}
                disabled={!temsocio}
              >
                <Edit2 className="h-10 w-10 text-primary" />
                <div className="text-center">
                  <p className="font-semibold text-lg">Alterar Dados do(s) Sócio(s)</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Edite informações dos sócios cadastrados
                  </p>
                </div>
              </Button>
            </div>

            {/* Mensagem quando não tem sócios */}
            {!temsocio && (
              <Card className="border-dashed">
                <CardContent className="pt-6">
                  <div className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                      <Users className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">Nenhum sócio cadastrado</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Para usar as funcionalidades de pró-labore, é necessário cadastrar pelo
                        menos um sócio.
                      </p>
                    </div>
                    <Button
                      onClick={() => {
                        // Navegação para cadastro
                        // navigate({ to: '/pro-labore/cadastro-socios' });
                      }}
                      className="mt-2"
                    >
                      <Users className="mr-2 h-4 w-4" /> Cadastrar Primeiro Sócio
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal de Confirmação */}
      <AlertDialog open={showNoSocioModal} onOpenChange={setShowNoSocioModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive">Sócios Não Cadastrados</AlertDialogTitle>
            <AlertDialogDescription className="text-foreground">
              Para usar as funcionalidades de pró-labore, é necessário ter pelo menos um sócio
              cadastrado na empresa. Cadastre os sócios primeiro para continuar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowNoSocioModal(false)}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setShowNoSocioModal(false);
                // Navegação para cadastro
                // navigate({ to: '/pro-labore/cadastro-socios' });
              }}
            >
              <Users className="mr-2 h-4 w-4" /> Cadastrar Sócio
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
