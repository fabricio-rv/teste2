// import { useNavigate } from "@tanstack/react-router";
// import { ArrowLeft, Calendar, FileText, X } from "lucide-react";
// import { useEffect, useState } from "react";
// import { toast } from "sonner";
// import LoadingSpinner from "@/components/impostos/LoadingSpinner";
// import MonthModal from "@/components/impostos/MonthModal";
// import YearModal from "@/components/impostos/YearModal";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// import { httpClientInstance } from "@/services/httpClientInstance";
// import { RelatorioImpostoSimplesService } from "@/services/impostos";
// import { EstimativaImpostoServive } from "@/services/api/impostos/EstimativaImpostoServive";

// export default function ImpostosPage() {
//   const navigate = useNavigate();

//   const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
//   const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
//   const [uri, setUri] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [showMonthModal, setShowMonthModal] = useState(false);
//   const [showYearModal, setShowYearModal] = useState(false);
//   const [pdfError, setPdfError] = useState<string | null>(null);
//   const relatorioImpostoSimplesService = new RelatorioImpostoSimplesService(httpClientInstance);
//   const estimativaImpostoServive = new EstimativaImpostoServive(httpClientInstance)

//   const handleImposto = async () => {
//     try {
//       setLoading(true);
//       setPdfError(null);

//       const response = await relatorioImpostoSimplesService.exec({
//         mes: selectedMonth,
//         ano: selectedYear,
//       });

//       setUri(response);

//       toast.success("Documento gerado com sucesso", {
//         description: `Período: ${getMonthName(selectedMonth)}/${selectedYear}`,
//       });
//     } catch (error: unknown) {
//       console.error("Erro:", error);

//       let errorMessage = "Erro ao carregar o relatório";

//       if (error instanceof Error) {
//         errorMessage = error.message;
//       } else if (typeof error === "string") {
//         errorMessage = error;
//       } else if (error && typeof error === "object" && "message" in error) {
//         errorMessage = String((error as { message: unknown }).message);
//       }

//       setPdfError(errorMessage);

//       toast.error("Erro ao gerar documento", {
//         description: errorMessage,
//         duration: 5000,
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const clearPdf = () => {
//     setUri(null);
//     setPdfError(null);
//     toast.info("Visualização fechada");
//   };

//   const getMonthName = (monthValue: number) => {
//     const months = [
//       "Janeiro",
//       "Fevereiro",
//       "Março",
//       "Abril",
//       "Maio",
//       "Junho",
//       "Julho",
//       "Agosto",
//       "Setembro",
//       "Outubro",
//       "Novembro",
//       "Dezembro",
//     ];
//     return months[monthValue - 1] || "Selecione";
//   };

//   const periodoFormatado = `${getMonthName(selectedMonth)} de ${selectedYear}`;

//   useEffect(() => {
//     if (pdfError) {
//       toast.error("Erro ao carregar PDF", {
//         description: pdfError,
//         duration: 4000,
//       });
//     }
//   }, [pdfError]);

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
//       <div className="container mx-auto px-4 py-10 space-y-8">
//         <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
//           <div>
//             <Button
//               variant="ghost"
//               onClick={() => navigate({ to: "/dashboard" })}
//               className="gap-2 mb-4"
//             >
//               <ArrowLeft className="h-4 w-4" />
//               Voltar para o dashboard
//             </Button>
//             <h1 className="text-3xl font-bold leading-tight">Rotina de Impostos</h1>
//             <p className="text-muted-foreground">Gere e visualize documentos fiscais por período</p>
//           </div>
//         </header>

//         <Card className="md:col-span-2 shadow-sm">
//           <CardHeader>
//             <CardTitle className="flex items-center gap-2">
//               <FileText className="h-5 w-5 text-primary" />
//               Gerar Documento Fiscal
//             </CardTitle>
//             <CardDescription>
//               Selecione o período para gerar o documento de impostos
//             </CardDescription>
//           </CardHeader>
//           <CardContent className="space-y-6">
//             <div className="space-y-4">
//               <h3 className="text-lg font-semibold">Selecione o período:</h3>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 {/* Mês */}
//                 <div className="space-y-2">
//                   <label htmlFor="month-select" className="text-sm font-medium">
//                     Mês
//                   </label>
//                   <Button
//                     id="month-select"
//                     variant="outline"
//                     className="w-full justify-between h-12"
//                     onClick={() => setShowMonthModal(true)}
//                     disabled={loading}
//                   >
//                     <span className={loading ? "text-muted-foreground" : ""}>
//                       {getMonthName(selectedMonth)}
//                     </span>
//                     <Calendar className="h-4 w-4" />
//                   </Button>
//                 </div>

//                 {/* Ano */}
//                 <div className="space-y-2">
//                   <label htmlFor="year-select" className="text-sm font-medium">
//                     Ano
//                   </label>
//                   <Button
//                     id="year-select"
//                     variant="outline"
//                     className="w-full justify-between h-12"
//                     onClick={() => setShowYearModal(true)}
//                     disabled={loading}
//                   >
//                     <span className={loading ? "text-muted-foreground" : ""}>{selectedYear}</span>
//                     <Calendar className="h-4 w-4" />
//                   </Button>
//                 </div>
//               </div>
//             </div>

//             <div className="pt-4">
//               <Button onClick={handleImposto} disabled={loading} className="w-full h-12 text-lg">
//                 {loading ? <LoadingSpinner /> : <>Gerar Documento</>}
//               </Button>
//             </div>
//           </CardContent>
//         </Card>

//         {uri && (
//           <Card className="shadow-sm">
//             <CardHeader>
//               <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//                 <div>
//                   <CardTitle>Visualização do Documento</CardTitle>
//                   <CardDescription>
//                     Visualização do PDF gerado para {periodoFormatado}
//                   </CardDescription>
//                 </div>

//                 <div className="flex gap-2">
//                   <Button variant="outline" size="sm" onClick={clearPdf} className="gap-2">
//                     <X className="h-4 w-4" />
//                     Fechar
//                   </Button>
//                 </div>
//               </div>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               {pdfError && (
//                 <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
//                   <div className="flex items-start gap-2">
//                     <div className="mt-0.5 h-4 w-4 rounded-full bg-destructive flex-shrink-0" />
//                     <div>
//                       <p className="font-semibold text-destructive">Erro ao carregar PDF</p>
//                       <p className="text-sm text-destructive/90">{pdfError}</p>
//                       <Button
//                         variant="link"
//                         size="sm"
//                         className="h-auto p-0 text-destructive"
//                         onClick={() => setPdfError(null)}
//                       >
//                         Fechar
//                       </Button>
//                     </div>
//                   </div>
//                 </div>
//               )}

//               <div className="border rounded-lg overflow-hidden h-[600px]">
//                 <iframe
//                   src={uri}
//                   title={`PDF Impostos ${periodoFormatado}`}
//                   className="w-full h-full"
//                   onError={() =>
//                     setPdfError("Não foi possível carregar o PDF. Tente fazer o download.")
//                   }
//                 />
//               </div>

//               <p className="text-sm text-muted-foreground text-center">
//                 Se o PDF não estiver visível, tente gerar o arquivo novamente, se o erro persistir
//                 entre em contato com o suporte.
//               </p>
//             </CardContent>
//           </Card>
//         )}

//         <MonthModal
//           isOpen={showMonthModal}
//           onClose={() => setShowMonthModal(false)}
//           selectedMonth={selectedMonth}
//           onSelectMonth={setSelectedMonth}
//         />

//         <YearModal
//           isOpen={showYearModal}
//           onClose={() => setShowYearModal(false)}
//           selectedYear={selectedYear}
//           onSelectYear={setSelectedYear}
//         />
//       </div>
//     </div>
//   );
// }

import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  DollarSign,
  FileText,
  TrendingUp,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import LoadingSpinner from "@/components/impostos/LoadingSpinner";
import MonthModal from "@/components/impostos/MonthModal";
import YearModal from "@/components/impostos/YearModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  EstimativaImpostoServive,
  type EstimativaImpostoServiveResponse,
} from "@/services/api/impostos/EstimativaImpostoServive";
import { httpClientInstance } from "@/services/httpClientInstance";
import { RelatorioImpostoSimplesService } from "@/services/impostos";

export default function ImpostosPage() {
  const navigate = useNavigate();

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [uri, setUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingEstimativa, setLoadingEstimativa] = useState(false);
  const [showMonthModal, setShowMonthModal] = useState(false);
  const [showYearModal, setShowYearModal] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  // Estado para armazenar a estimativa
  const [estimativa, setEstimativa] = useState<EstimativaImpostoServiveResponse | null>(null);
  const [estimativaError, setEstimativaError] = useState<string | null>(null);

  const relatorioImpostoSimplesService = new RelatorioImpostoSimplesService(httpClientInstance);
  const estimativaImpostoServive = new EstimativaImpostoServive(httpClientInstance);

  // Buscar estimativa ao carregar o componente
  const fetchEstimativa = async () => {
    try {
      setLoadingEstimativa(true);
      setEstimativaError(null);

      // Ajuste a chamada conforme os parâmetros que seu serviço precisa
      const response = await estimativaImpostoServive.exec(selectedMonth, selectedYear);

      setEstimativa(response);
    } catch (error: unknown) {
      console.error("Erro ao buscar estimativa:", error);

      let errorMessage = "Erro ao carregar estimativa de impostos";

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      } else if (error && typeof error === "object" && "message" in error) {
        errorMessage = String((error as { message: unknown }).message);
      }

      setEstimativaError(errorMessage);

      toast.error("Erro ao carregar estimativa", {
        description: errorMessage,
        duration: 3000,
      });
    } finally {
      setLoadingEstimativa(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    fetchEstimativa();
  }, []); // Executa apenas uma vez ao montar

  // Efeito para buscar estimativa quando mês/ano mudar
  useEffect(() => {
    if (selectedMonth && selectedYear) {
      fetchEstimativa();
    }
  }, [selectedMonth, selectedYear]);

  const handleImposto = async () => {
    try {
      setLoading(true);
      setPdfError(null);

      const response = await relatorioImpostoSimplesService.exec({
        mes: selectedMonth,
        ano: selectedYear,
      });

      setUri(response);

      toast.success("Documento gerado com sucesso", {
        description: `Período: ${getMonthName(selectedMonth)}/${selectedYear}`,
      });
    } catch (error: unknown) {
      console.error("Erro:", error);

      let errorMessage = "Erro ao carregar o relatório";

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      } else if (error && typeof error === "object" && "message" in error) {
        errorMessage = String((error as { message: unknown }).message);
      }

      setPdfError(errorMessage);

      toast.error("Erro ao gerar documento", {
        description: errorMessage,
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const clearPdf = () => {
    setUri(null);
    setPdfError(null);
    toast.info("Visualização fechada");
  };

  const getMonthName = (monthValue: number) => {
    const months = [
      "Janeiro",
      "Fevereiro",
      "Março",
      "Abril",
      "Maio",
      "Junho",
      "Julho",
      "Agosto",
      "Setembro",
      "Outubro",
      "Novembro",
      "Dezembro",
    ];
    return months[monthValue - 1] || "Selecione";
  };

  const periodoFormatado = `${getMonthName(selectedMonth)} de ${selectedYear}`;

  // Formatar valor monetário
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  // Formatar data
  // const formatDate = (dateString: string) => {
  //   return new Date(dateString).toLocaleDateString("pt-BR");
  // };

  // Função para obter a cor baseada no status
  // const getStatusColor = (status: string) => {
  //   switch (status) {
  //     case "PAGO":
  //       return "text-green-600 bg-green-50 border-green-200";
  //     case "CALCULADO":
  //       return "text-blue-600 bg-blue-50 border-blue-200";
  //     case "PENDENTE":
  //       return "text-amber-600 bg-amber-50 border-amber-200";
  //     default:
  //       return "text-gray-600 bg-gray-50 border-gray-200";
  //   }
  // };

  // Função para obter o texto do status
  // const getStatusText = (status: string) => {
  //   switch (status) {
  //     case "PAGO":
  //       return "Pago";
  //     case "CALCULADO":
  //       return "Calculado";
  //     case "PENDENTE":
  //       return "Pendente";
  //     default:
  //       return status;
  //   }
  // };

  useEffect(() => {
    if (pdfError) {
      toast.error("Erro ao carregar PDF", {
        description: pdfError,
        duration: 4000,
      });
    }
  }, [pdfError]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <div className="container mx-auto px-4 py-10 space-y-8">
        <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate({ to: "/dashboard" })}
              className="gap-2 mb-4"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar para o dashboard
            </Button>
            <h1 className="text-3xl font-bold leading-tight">Rotina de Impostos</h1>
            <p className="text-muted-foreground">Gere e visualize documentos fiscais por período</p>
          </div>
        </header>

        {/* Card de Estimativa Mensal */}
        <Card className="shadow-sm border-l-4 border-l-primary">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Estimativa Mensal de Impostos
            </CardTitle>
            <CardDescription>Previsão de valor a ser pago para {periodoFormatado}</CardDescription>
          </CardHeader>
          <CardContent>
            {loadingEstimativa ? (
              <div className="flex justify-center items-center py-8">
                <LoadingSpinner />
                <span className="ml-2 text-muted-foreground">Carregando estimativa...</span>
              </div>
            ) : estimativaError ? (
              <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-destructive">Erro ao carregar estimativa</p>
                    <p className="text-sm text-destructive/90">{estimativaError}</p>
                    <Button
                      variant="link"
                      size="sm"
                      className="h-auto p-0 text-destructive"
                      onClick={fetchEstimativa}
                    >
                      Tentar novamente
                    </Button>
                  </div>
                </div>
              </div>
            ) : estimativa ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Valor Estimado */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <DollarSign className="h-4 w-4" />
                    <span>Valor Estimado Aproximadamente</span>
                  </div>
                  <p className="text-3xl font-bold text-primary">
                    {formatCurrency(estimativa.impostoAproximado)}
                  </p>
                </div>

                {/* Observações (se houver) */}
                {/* {estimativa.fileName && (
                  <div className="md:col-span-3 mt-4">
                    <div className="text-sm text-muted-foreground mb-1">Observações</div>
                    <div className="p-3 bg-secondary/50 rounded-lg border">
                      <p className="text-sm">{estimativa.fileName}</p>
                    </div>
                  </div>
                )} */}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Nenhuma estimativa disponível para o período selecionado</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Gerar Documento Fiscal
            </CardTitle>
            <CardDescription>
              Selecione o período para gerar o documento de impostos
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Selecione o período:</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Mês */}
                <div className="space-y-2">
                  <label htmlFor="month-select" className="text-sm font-medium">
                    Mês
                  </label>
                  <Button
                    id="month-select"
                    variant="outline"
                    className="w-full justify-between h-12"
                    onClick={() => setShowMonthModal(true)}
                    disabled={loading || loadingEstimativa}
                  >
                    <span className={loading || loadingEstimativa ? "text-muted-foreground" : ""}>
                      {getMonthName(selectedMonth)}
                    </span>
                    <Calendar className="h-4 w-4" />
                  </Button>
                </div>

                {/* Ano */}
                <div className="space-y-2">
                  <label htmlFor="year-select" className="text-sm font-medium">
                    Ano
                  </label>
                  <Button
                    id="year-select"
                    variant="outline"
                    className="w-full justify-between h-12"
                    onClick={() => setShowYearModal(true)}
                    disabled={loading || loadingEstimativa}
                  >
                    <span className={loading || loadingEstimativa ? "text-muted-foreground" : ""}>
                      {selectedYear}
                    </span>
                    <Calendar className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Button
                onClick={handleImposto}
                disabled={loading || loadingEstimativa}
                className="w-full h-12 text-lg"
              >
                {loading ? <LoadingSpinner /> : <>Gerar Documento</>}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Resto do código permanece igual... */}
        {uri && (
          <Card className="shadow-sm">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>Visualização do Documento</CardTitle>
                  <CardDescription>
                    Visualização do PDF gerado para {periodoFormatado}
                  </CardDescription>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={clearPdf} className="gap-2">
                    <X className="h-4 w-4" />
                    Fechar
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {pdfError && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5 h-4 w-4 rounded-full bg-destructive flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-destructive">Erro ao carregar PDF</p>
                      <p className="text-sm text-destructive/90">{pdfError}</p>
                      <Button
                        variant="link"
                        size="sm"
                        className="h-auto p-0 text-destructive"
                        onClick={() => setPdfError(null)}
                      >
                        Fechar
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <div className="border rounded-lg overflow-hidden h-[600px]">
                <iframe
                  src={uri}
                  title={`PDF Impostos ${periodoFormatado}`}
                  className="w-full h-full"
                  onError={() =>
                    setPdfError("Não foi possível carregar o PDF. Tente fazer o download.")
                  }
                />
              </div>

              <p className="text-sm text-muted-foreground text-center">
                Se o PDF não estiver visível, tente gerar o arquivo novamente, se o erro persistir
                entre em contato com o suporte.
              </p>
            </CardContent>
          </Card>
        )}

        <MonthModal
          isOpen={showMonthModal}
          onClose={() => setShowMonthModal(false)}
          selectedMonth={selectedMonth}
          onSelectMonth={setSelectedMonth}
        />

        <YearModal
          isOpen={showYearModal}
          onClose={() => setShowYearModal(false)}
          selectedYear={selectedYear}
          onSelectYear={setSelectedYear}
        />
      </div>
    </div>
  );
}
