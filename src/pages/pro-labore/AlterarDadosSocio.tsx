import { Loader2, Users } from "lucide-react";
import { Header } from "@/components/pro-labore/alterar-dados-socio/Header";
import { SocioForm } from "@/components/pro-labore/alterar-dados-socio/SocioForm";
import { SubmitButtons } from "@/components/pro-labore/alterar-dados-socio/SubmitButtons";
import { useAlterarDadosSocios } from "@/components/pro-labore/alterar-dados-socio/useAlterarDadosSocios";
import { CardHeader, CardTitle } from "@/components/ui/card";

export default function AlterarDadosSocioPage() {
  const {
    form,
    sociosFields,
    removeSocio,
    loadingCep,
    loadingCities,
    isLoadingData,
    isSubmitting,
    handleSearchCep,
    handleSearchCities,
    getCityOptions,
    formatCPF,
    formatPhone,
    formatCEP,
    formatCurrency,
    adicionarDependente,
    removerDependente,
    calcularIdade,
    onSubmit,
    isDirty,
  } = useAlterarDadosSocios();

  if (isLoadingData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Carregando dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <Header />

        <form onSubmit={onSubmit}>
          <div className="shadow-lg bg-card rounded-lg border p-6">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-3xl font-bold">Alterar dados </CardTitle>
                </div>
              </div>
            </CardHeader>
            <div className="space-y-8">
              <div className="space-y-8">
                {sociosFields.map((field, socioIndex) => (
                  <SocioForm
                    key={field.id}
                    socioIndex={socioIndex}
                    control={form.control}
                    watch={form.watch}
                    setValue={form.setValue}
                    errors={form.formState.errors}
                    loadingCep={loadingCep}
                    loadingCities={loadingCities}
                    onRemove={() => sociosFields.length > 1 && removeSocio(socioIndex)}
                    onSearchCep={handleSearchCep}
                    onSearchCities={handleSearchCities}
                    getCityOptions={getCityOptions}
                    formatCPF={formatCPF}
                    formatPhone={formatPhone}
                    formatCEP={formatCEP}
                    formatCurrency={formatCurrency}
                    adicionarDependente={adicionarDependente}
                    removerDependente={removerDependente}
                    calcularIdade={calcularIdade}
                    isFirstSocio={socioIndex === 0}
                  />
                ))}
              </div>

              <SubmitButtons
                isSubmitting={isSubmitting}
                onCancel={() => window.history.back()}
                isDirty={isDirty}
                onSubmit={onSubmit}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
