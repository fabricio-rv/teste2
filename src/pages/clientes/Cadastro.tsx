import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Building2, User } from "lucide-react";
import { useState } from "react";
import { FormClientePF } from "@/components/clientes/PF/FormClientePF";
import { useCadastroClientePF } from "@/components/clientes/PF/useCadastroClientePF";
import { FormClientePJ } from "@/components/clientes/PJ/FormClientePJ";
import { useCadastroClientePJ } from "@/components/clientes/PJ/useCadastroClientePJ";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function CadastroClientePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"pf" | "pj">("pf");

  const {
    formData: formDataPF,
    isLoadingCep: isLoadingCepPF,
    isSubmitting: isSubmittingPF,
    handleInputChange: handleInputChangePF,
    handleCepChange: handleCepChangePF,
    buscarEnderecoPorCep: buscarEnderecoPorCepPF,
    handleSubmitPF,
  } = useCadastroClientePF();

  const {
    formData: formDataPJ,
    isSubmitting: isSubmittingPJ,
    handleInputChange: handleInputChangePJ,
    handleSubmitPJ,
  } = useCadastroClientePJ();

  const handleCancel = () => {
    navigate({ to: "/clientes/todosClientes" });
  };

  const handleSuccessPF = () => {
    setTimeout(() => {
      navigate({ to: "/clientes/todosClientes" });
    }, 1000);
  };

  const handleSuccessPJ = () => {
    setTimeout(() => {
      navigate({ to: "/clientes/todosClientes" });
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate({ to: "/clientes/todosClientes" })}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>

          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary/10">
              {activeTab === "pf" ? (
                <User className="h-8 w-8 text-primary" />
              ) : (
                <Building2 className="h-8 w-8 text-primary" />
              )}
            </div>
            <div className="text-center">
              <h1 className="text-3xl font-bold">
                Cadastrar Cliente {activeTab === "pf" ? "PF" : "PJ"}
              </h1>
              <p className="text-muted-foreground">
                {activeTab === "pf"
                  ? "Preencha os dados da Pessoa Física"
                  : "Preencha os dados da Pessoa Jurídica"}
              </p>
            </div>
          </div>

          <div>{/* Espaço reservado para alinhamento */}</div>
        </div>

        <Separator />

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "pf" | "pj")}>
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
            <TabsTrigger
              value="pf"
              className="gap-2 data-[state=active]:bg-[#4fa82a] data-[state=active]:text-white"
            >
              <User className="h-4 w-4" />
              Pessoa Física
            </TabsTrigger>
            <TabsTrigger
              value="pj"
              className="gap-2 data-[state=active]:bg-[#4fa82a] data-[state=active]:text-white"
            >
              <Building2 className="h-4 w-4" />
              Pessoa Jurídica
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pf" className="space-y-8">
            <FormClientePF
              formData={formDataPF}
              isLoading={isSubmittingPF}
              isLoadingCep={isLoadingCepPF}
              onSubmit={(e) => handleSubmitPF(e, handleSuccessPF)}
              onInputChange={handleInputChangePF}
              onCepChange={handleCepChangePF}
              onBuscarCep={buscarEnderecoPorCepPF}
              onCancel={handleCancel}
            />
          </TabsContent>

          <TabsContent value="pj" className="space-y-8">
            <FormClientePJ
              formData={formDataPJ}
              isLoading={isSubmittingPJ}
              onSubmit={(e) => handleSubmitPJ(e, handleSuccessPJ)}
              onInputChange={handleInputChangePJ}
              onCancel={handleCancel}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
