import { Loader2 } from "lucide-react";
import { Header } from "@/components/pro-labore/registrar-socio/Header";
import { QuantidadeSocios } from "@/components/pro-labore/registrar-socio/QuantidadeSocios";
import { SocioForm } from "@/components/pro-labore/registrar-socio/SocioForm";
import { SubmitButtons } from "@/components/pro-labore/registrar-socio/SubmitButtons";
import { useRegistrarSocios } from "@/components/pro-labore/registrar-socio/useRegistrarSocios";

export default function RegistrarSociosPage() {
  const {
    form,
    sociosFields,
    removeSocio,
    loadingCep,
    loadingCities,
    isLoadingData,
    isSubmitting,
    clearSavedData,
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
    subscriptionPlan,
    getColaboradorDefaultValues,
  } = useRegistrarSocios();

  if (isLoadingData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Carregando dados salvos...</p>
        </div>
      </div>
    );
  }

  const quantidadeOptions = [
    { value: 1, label: "1" },
    ...(subscriptionPlan === "1" || subscriptionPlan === "2"
      ? []
      : [2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => ({
          value,
          label: value.toString(),
        }))),
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <Header onClearData={clearSavedData} />

        <form onSubmit={onSubmit}>
          <div className="shadow-lg bg-card rounded-lg border p-6">
            <div className="space-y-8">
              <QuantidadeSocios
                control={form.control}
                options={quantidadeOptions}
                errors={form.formState.errors}
                getValues={form.getValues}
                setValue={form.setValue}
                canAddMoreSocios={(num: number) => {
                  if (subscriptionPlan === "1" || subscriptionPlan === "2") {
                    return num <= 1;
                  }
                  return true;
                }}
                getColaboradorDefaultValues={getColaboradorDefaultValues}
              />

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
                onSubmit={onSubmit}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
