import { useNavigate } from "@tanstack/react-router";
import { addMinutes } from "date-fns";
import { ArrowLeft, Calendar, Eye, FileText } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import LoadingOverlay from "@/components/loading/LoadingOverlay";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { NewNF } from "@/DTO/nota-fiscal/nova-nota";
import {
  type CompanySocioDTO,
  GetUserCompanyService,
} from "@/services/api/nota-fiscal/get-user-company.service";
import { GenerateNFPreviewService } from "@/services/api/nota-fiscal/preview-nota.service";
import { httpClientInstance } from "@/services/httpClientInstance";
import { useSessionStore } from "@/store/session";
import Checkbox from "@/utils/checkbox";
import { downloadPDF, openPDFInNewTab, revokePDFUrl } from "@/utils/nota-fiscal/pdf-utils";
import { ClienteSelect } from "./prenchimento-dados/cliente-select";
import { DescricaoServicoInput } from "./prenchimento-dados/descricao-servico-input";
import { MunicipioSelect } from "./prenchimento-dados/municipio-select";
import { NaturezaServicoSelectSimple } from "./prenchimento-dados/natureza-servico-select";
import { TipoServicoSelect, useTipoServico } from "./prenchimento-dados/tipo-servico-select";
import { ValorTotalInput } from "./prenchimento-dados/valor-total-input";
//import { ShareButtons } from "./preview-pdf/nota-fiscal.tsx/share-buttons";
import { NotaFiscalModal } from "./preview-pdf/nota-fiscal.tsx/nota-fiscal-modal";
import { useEmitirNotaFiscal } from "./preview-pdf/nota-fiscal.tsx/use-emitir-nota-fiscal";
import { PreviewCard } from "./preview-pdf/preview-card";

interface AtividadeSP {
  codigo: string;
  descricao: string;
  aliqota: number;
  label?: string;
  value?: string;
}

interface SuccessData {
  notaId: number;
  notaUrl?: string;
  boletoUrl?: string;
  empresaRazaoSocial?: string;
  clienteRazaoSocial?: string;
  descricaoServico?: string;
  valorServico?: number;
  dataEmissao?: Date;
}

export default function EmitirNotaFiscal() {
  const navigate = useNavigate();
  const [customerCollectTaxes, setCustomerCollectTaxes] = useState(false);
  const [hasSchedule, setHasSchedule] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState("form");
  const [generateBoleto, setGenerateBoleto] = useState(false);
  const [temChaveStripe, setTemChaveStripe] = useState(false);
  const [empresaLoading, setEmpresaLoading] = useState(true);
  const [empresaError, setEmpresaError] = useState<string | null>(null);
  const [selectedAtividadeSP, setSelectedAtividadeSP] = useState<AtividadeSP | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successData, setSuccessData] = useState<SuccessData | null>(null);
  const [clienteInfo, setClienteInfo] = useState<{
    razaoSocial?: string;
    nome?: string;
  }>({});

  const generateNFPreviewService = new GenerateNFPreviewService(httpClientInstance);
  const getUserCompanyService = new GetUserCompanyService();
  const { subscriptionPlan, municipioEmpresa, session } = useSessionStore();
  const [formData, setFormData] = useState({
    clientId: "",
    naturezaDoServico: "",
    codigoMunicipio: "",
    codigoTributacaoMunicipio: "",
    descricaoServico: "",
    valor: "",
    day: "",
    tipoServico: "",
  });
  const {
    getAliquotaSaoPaulo,
    atividadesSPFormatado,
    companyActivitiesFormatado,
    getServicoByCodigo,
  } = useTipoServico();

  const {
    loading: isEmitting,
    isPolling,
    emitirNotaFiscal,
  } = useEmitirNotaFiscal({
    onSuccess: (notaId, boletoUrl) => {
      const clienteNome = clienteInfo.razaoSocial || clienteInfo.nome || "Cliente";

      setSuccessData({
        notaId,
        notaUrl: pdfUrl || undefined,
        boletoUrl: boletoUrl || undefined,
        empresaRazaoSocial: session?.nome || "Sua Empresa",
        clienteRazaoSocial: clienteNome,
        descricaoServico: formData.descricaoServico.trim(),
        valorServico: parseFloat(formData.valor.replace(/\./g, "").replace(",", ".")) || 0,
        dataEmissao: new Date(),
      });

      setShowSuccessModal(true);
    },
    onError: (error) => {
      alert(`❌ Erro: ${error}`);
    },
  });

  const municipioEmpresaParaVerificar = municipioEmpresa;

  const isSaoPauloEmpresa = useMemo(() => {
    if (!municipioEmpresaParaVerificar) return false;

    const municipioLower = municipioEmpresaParaVerificar.toLowerCase();
    return (
      municipioLower.includes("são paulo") ||
      municipioLower.includes("sao paulo") ||
      municipioEmpresaParaVerificar.includes("3550308")
    );
  }, [municipioEmpresaParaVerificar]);

  useEffect(() => {
    const fetchEmpresaInfo = async () => {
      try {
        setEmpresaLoading(true);
        setEmpresaError(null);

        const empresa: CompanySocioDTO = await getUserCompanyService.exec();
        setTemChaveStripe(empresa.temChaveStripe || false);
      } catch (error: unknown) {
        console.error("❌ Erro ao carregar informações da empresa:", error);
        if (error instanceof Error) {
          setEmpresaError(error.message || "Erro ao buscar dados da empresa");
        }
        setTemChaveStripe(false);
      } finally {
        setEmpresaLoading(false);
      }
    };

    fetchEmpresaInfo();
  }, [getUserCompanyService.exec]);

  useEffect(() => {
    if (formData.codigoMunicipio) {
      if (isSaoPauloEmpresa) {
        setFormData((prev) => ({
          ...prev,
          codigoTributacaoMunicipio: "",
          tipoServico: "",
        }));
        setSelectedAtividadeSP(null);
      } else {
        setSelectedAtividadeSP(null);
      }
    }
  }, [formData.codigoMunicipio, isSaoPauloEmpresa]);

  useEffect(() => {
    const atualizarAtividadeSP = () => {
      if (isSaoPauloEmpresa && formData.codigoTributacaoMunicipio && atividadesSPFormatado) {
        const atividadeSelecionada = atividadesSPFormatado.find(
          (atividade) => atividade.value === formData.codigoTributacaoMunicipio,
        );

        if (atividadeSelecionada) {
          const aliqota = getAliquotaSaoPaulo?.(formData.codigoTributacaoMunicipio) || 0;

          setSelectedAtividadeSP({
            codigo: atividadeSelecionada.value,
            descricao: atividadeSelecionada.label,
            aliqota: aliqota,
            label: atividadeSelecionada.label,
            value: atividadeSelecionada.value,
          });

          setFormData((prev) => ({
            ...prev,
            tipoServico: atividadeSelecionada.label,
          }));
        } else {
          setSelectedAtividadeSP(null);
        }
      } else if (!isSaoPauloEmpresa && formData.codigoTributacaoMunicipio) {
        if (companyActivitiesFormatado) {
          const atividadeSelecionada = companyActivitiesFormatado.find(
            (atividade) => atividade.value === formData.codigoTributacaoMunicipio,
          );

          if (atividadeSelecionada) {
            const servico = getServicoByCodigo?.(formData.codigoTributacaoMunicipio) || "";
            setFormData((prev) => ({
              ...prev,
              tipoServico: servico,
            }));
            setSelectedAtividadeSP(null);
          }
        }
      } else {
        setSelectedAtividadeSP(null);
      }
    };

    atualizarAtividadeSP();
  }, [
    formData.codigoTributacaoMunicipio,
    isSaoPauloEmpresa,
    atividadesSPFormatado,
    companyActivitiesFormatado,
    getAliquotaSaoPaulo,
    getServicoByCodigo,
  ]);

  useEffect(() => {
    return () => {
      revokePDFUrl(pdfUrl);
    };
  }, [pdfUrl]);

  const planoCompativel = subscriptionPlan !== "1";

  const podeGerarBoleto = (
    valorTotal: number,
    hasScheduleLocal: boolean = hasSchedule,
    temChaveStripeLocal: boolean = temChaveStripe,
    planoCompativelLocal: boolean = planoCompativel,
  ) => {
    return valorTotal >= 5 && !hasScheduleLocal && temChaveStripeLocal && planoCompativelLocal;
  };

  const handleTipoSaoPauloChange = (codigo: string, descricao: string, aliqota?: number) => {
    if (codigo && descricao) {
      setSelectedAtividadeSP({
        codigo,
        descricao,
        aliqota: aliqota || 0,
        label: descricao,
        value: codigo,
      });

      setFormData((prev) => ({
        ...prev,
        tipoServico: descricao,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (
        !formData.clientId ||
        !formData.codigoMunicipio ||
        !formData.descricaoServico ||
        !formData.valor
      ) {
        alert("Preencha todos os campos obrigatórios");
        setIsLoading(false);
        return;
      }

      if (!isSaoPauloEmpresa && !formData.codigoTributacaoMunicipio) {
        alert("Selecione o tipo de serviço");
        setIsLoading(false);
        return;
      }

      const valorNumerico = parseFloat(formData.valor.replace(/\./g, "").replace(",", ".")) || 0;

      if (valorNumerico <= 0) {
        alert("O valor deve ser maior que zero");
        setIsLoading(false);
        return;
      }

      const previewPayload: NewNF = {
        naturezaOperacao: Number(formData.naturezaDoServico),
        codigoMunicipio: formData.codigoMunicipio,
        codigoTributacaoMunicipio: formData.codigoTributacaoMunicipio,
        clientId: Number(formData.clientId),
        descricao: formData.descricaoServico.trim(),
        valorTotal: valorNumerico,
        recolherImposto: customerCollectTaxes,
        tipoServico: "",
      };

      if (isSaoPauloEmpresa && selectedAtividadeSP) {
        previewPayload.aliqota = selectedAtividadeSP.aliqota;
        previewPayload.tipoServicoSP = formData.codigoTributacaoMunicipio;
        previewPayload.tipoServico = selectedAtividadeSP.descricao;
      } else {
        previewPayload.tipoServico = formData.tipoServico || "";
      }

      const token = localStorage.getItem("token") || undefined;

      const { dataUrl } = await generateNFPreviewService.exec(previewPayload, token);
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }

      const response = await fetch(dataUrl);
      const pdfBlob = await response.blob();
      const blobUrl = URL.createObjectURL(pdfBlob);

      revokePDFUrl(pdfUrl);

      setPdfBlob(pdfBlob);
      setPdfUrl(blobUrl);
      setShowPreview(true);
      setActiveTab("preview");
      setGenerateBoleto(false);
      console.log("🔗 Blob URL:", blobUrl);
    } catch (err: unknown) {
      console.error("❌ Erro ao gerar pré-nota:", err);
      if (err instanceof Error) {
        alert(`Erro: ${err.message || "Não foi possível gerar o preview"}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (pdfBlob) {
      downloadPDF(pdfBlob, `pre-nota-${Date.now()}.pdf`);
    }
  };

  const handleOpenInNewTab = () => {
    if (pdfBlob) {
      openPDFInNewTab(pdfBlob);
    }
  };

  const handleClosePreview = () => {
    setShowPreview(false);
    setActiveTab("form");
    revokePDFUrl(pdfUrl);
    setPdfUrl(null);
    setPdfBlob(null);
    setGenerateBoleto(false);
    setSelectedAtividadeSP(null);
  };

  const handleConfirmEmit = async () => {
    const valorNumerico = parseFloat(formData.valor.replace(/\./g, "").replace(",", ".")) || 0;

    const podeGerar = podeGerarBoleto(valorNumerico);

    if (generateBoleto && !podeGerar) {
      alert("Não é possível gerar boleto com as configurações atuais");
      return;
    }

    const formatAgendamentoData = (dataAgendamento: string) => {
      const selectedDate = new Date(dataAgendamento);
      const dateWith3Minutes = addMinutes(selectedDate, 3);
      const utcDate = new Date(dateWith3Minutes.getTime() - 3 * 60 * 60 * 1000);
      return utcDate.toISOString();
    };

    const novaNotaPayload: NewNF = {
      naturezaOperacao: Number(formData.naturezaDoServico),
      codigoMunicipio: formData.codigoMunicipio,
      codigoTributacaoMunicipio: formData.codigoTributacaoMunicipio,
      clientId: Number(formData.clientId),
      descricao: formData.descricaoServico.trim(),
      valorTotal: valorNumerico,
      recolherImposto: customerCollectTaxes,
      tipoServico: formData.tipoServico || "",
    };

    if (isSaoPauloEmpresa) {
      novaNotaPayload.aliqota = selectedAtividadeSP?.aliqota ?? 0;
      novaNotaPayload.tipoServicoSP = formData.codigoTributacaoMunicipio;
    }

    let dataAgendamentoFormatada: string | undefined;

    if (hasSchedule && formData.day) {
      dataAgendamentoFormatada = formatAgendamentoData(formData.day);
    }

    await emitirNotaFiscal({
      novaNota: novaNotaPayload,
      hasSchedule,
      generateBoleto: generateBoleto && podeGerar,
      dataAgendamento: dataAgendamentoFormatada,
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleMunicipioChange = (value: string) => {
    handleInputChange("codigoMunicipio", value);
  };

  const handleClienteSelect = (value: string) => {
    handleInputChange("clientId", value);
    setClienteInfo({
      nome: `Cliente ${value}`,
    });
  };

  const handleConcluir = () => {
    setShowSuccessModal(false);
    setSuccessData(null);
    setFormData({
      clientId: "",
      naturezaDoServico: "",
      codigoMunicipio: "",
      codigoTributacaoMunicipio: "",
      descricaoServico: "",
      valor: "",
      day: "",
      tipoServico: "",
    });
    setCustomerCollectTaxes(false);
    setHasSchedule(false);
    setGenerateBoleto(false);
    setSelectedAtividadeSP(null);
    setShowPreview(false);
    setActiveTab("form");
    setClienteInfo({});
  };

  const valorTotal = parseFloat(formData.valor.replace(/\./g, "").replace(",", ".")) || 0;
  const podeGerar = podeGerarBoleto(valorTotal);

  return (
    <>
      <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <Button
              variant="ghost"
              onClick={() => navigate({ to: "/dashboard" })}
              className="gap-2 mb-4"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar para o dashboard
            </Button>

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-primary/10">
                <FileText className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Emitir Nota Fiscal</h1>
                <p className="text-muted-foreground">
                  Preencha os dados para emitir uma nova nota fiscal
                </p>
              </div>
            </div>
          </div>

          {empresaLoading && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-700 flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                Carregando informações da empresa...
              </p>
            </div>
          )}

          {empresaError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">⚠️ {empresaError}</p>
            </div>
          )}

          <div className={`grid ${showPreview ? "lg:grid-cols-2" : "grid-cols-1"} gap-6`}>
            <div>
              <Card>
                <CardContent className="space-y-6 pt-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold">Dados da Nota Fiscal</h2>
                    {showPreview && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveTab("form")}
                        className={activeTab === "form" ? "bg-secondary" : ""}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Formulário
                      </Button>
                    )}
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <ClienteSelect value={formData.clientId} onChange={handleClienteSelect} />

                    <NaturezaServicoSelectSimple
                      value={formData.naturezaDoServico}
                      onChange={(value) => handleInputChange("naturezaDoServico", value)}
                    />

                    <MunicipioSelect
                      value={formData.codigoMunicipio}
                      onChange={handleMunicipioChange}
                    />

                    <TipoServicoSelect
                      value={formData.codigoTributacaoMunicipio}
                      onChange={(value) => handleInputChange("codigoTributacaoMunicipio", value)}
                      required
                      onTipoSaoPauloChange={handleTipoSaoPauloChange}
                      onServicoChange={(servico) => {
                        handleInputChange("tipoServico", servico);
                      }}
                    />

                    <DescricaoServicoInput
                      value={formData.descricaoServico}
                      onChange={(value) => handleInputChange("descricaoServico", value)}
                      required
                      maxLength={250}
                      minRows={3}
                      showCharacterCount={true}
                    />

                    <ValorTotalInput
                      value={Number(formData.valor)}
                      onChange={(value) => handleInputChange("valor", String(value))}
                      required
                    />

                    <div className="space-y-4 pt-4 border-t">
                      <Checkbox checked={customerCollectTaxes} onChange={setCustomerCollectTaxes}>
                        Cliente recolherá os impostos
                      </Checkbox>

                      <Checkbox checked={hasSchedule} onChange={setHasSchedule}>
                        Deseja agendar emissão NF?
                      </Checkbox>
                    </div>

                    {hasSchedule && (
                      <div className="space-y-2 pt-4 border-t">
                        <Label className="flex items-center gap-2 text-base">
                          <Calendar className="h-4 w-4" />
                          Data de agendamento
                        </Label>
                        <Input
                          type="date"
                          value={formData.day}
                          onChange={(e) => handleInputChange("day", e.target.value)}
                          min={new Date().toISOString().split("T")[0]}
                        />
                      </div>
                    )}

                    <CardFooter className="px-0 pb-0 pt-6">
                      <div className="flex w-full justify-between">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => navigate({ to: "/dashboard" })}
                        >
                          Cancelar
                        </Button>

                        <Button
                          type="submit"
                          disabled={isLoading || isEmitting}
                          className="min-w-[200px] gap-2"
                        >
                          {isLoading ? (
                            <LoadingOverlay visible={true} text={"Gerando Preview"} />
                          ) : (
                            <>
                              <Eye className="h-4 w-4" />
                              Visualizar Pré-Nota
                            </>
                          )}
                        </Button>
                      </div>
                    </CardFooter>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className={`${activeTab === "preview" ? "block" : "hidden lg:block"}`}>
              <PreviewCard
                showPreview={showPreview}
                pdfBlob={pdfBlob}
                pdfUrl={pdfUrl}
                activeTab={activeTab}
                valorTotal={Number(formData.valor)}
                hasSchedule={hasSchedule}
                generateBoleto={generateBoleto}
                setGenerateBoleto={setGenerateBoleto}
                temChaveStripe={temChaveStripe}
                planoCompativel={planoCompativel}
                onDownload={handleDownloadPDF}
                onOpenNewTab={handleOpenInNewTab}
                onClosePreview={handleClosePreview}
                onConfirmEmit={handleConfirmEmit}
                loading={isEmitting}
              />
            </div>
          </div>

          {process.env.NODE_ENV === "development" && (
            <div className="mt-6 p-4 bg-gray-100 rounded-lg border">
              <h3 className="text-sm font-medium mb-2">Debug - Status da Emissão</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="font-medium">É São Paulo:</span>{" "}
                  {isSaoPauloEmpresa ? "✅" : "❌"}
                </div>
                <div>
                  <span className="font-medium">Atividade SP selecionada:</span>{" "}
                  {selectedAtividadeSP ? "✅" : "❌"}
                </div>
                <div>
                  <span className="font-medium">Código atividade:</span>{" "}
                  {formData.codigoTributacaoMunicipio || "Não selecionado"}
                </div>
                <div>
                  <span className="font-medium">Alíquota:</span>{" "}
                  {selectedAtividadeSP ? `${selectedAtividadeSP.aliqota}%` : "N/A"}
                </div>
                <div>
                  <span className="font-medium">Tipo serviço:</span> {formData.tipoServico || "N/A"}
                </div>
                <div>
                  <span className="font-medium">Valor total:</span> R$ {valorTotal.toFixed(2)}
                </div>
                <div>
                  <span className="font-medium">Pode gerar boleto:</span>{" "}
                  {podeGerar ? "✅ SIM" : "❌ NÃO"}
                </div>
                <div>
                  <span className="font-medium">Emissão em andamento:</span>{" "}
                  {isEmitting ? "⏳" : "✅"}
                </div>
                <div>
                  <span className="font-medium">Polling ativo:</span> {isPolling ? "🔄" : "✅"}
                </div>
              </div>
              {selectedAtividadeSP && (
                <div className="mt-2 pt-2 border-t">
                  <p className="font-medium">Detalhes Atividade SP:</p>
                  <pre className="text-xs bg-gray-800 text-white p-2 rounded mt-1 overflow-auto">
                    {JSON.stringify(selectedAtividadeSP, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <NotaFiscalModal
        open={showSuccessModal}
        onOpenChange={setShowSuccessModal}
        notaId={successData?.notaId || 0}
        notaPdfUrl={successData?.notaUrl}
        boletoPdfUrl={successData?.boletoUrl}
      />

      {showSuccessModal && successData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-green-600 flex items-center gap-2">
                    <FileText className="h-6 w-6" />
                    Nota Fiscal Emitida com Sucesso!
                  </h2>
                  <p className="text-gray-600 mt-1">Número da nota: #{successData.notaId}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowSuccessModal(false)}
                  className="h-8 w-8"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-green-800 mb-2">📄 Nota Fiscal</h3>
                    <p className="text-gray-600">Sua nota fiscal foi emitida com sucesso.</p>
                  </div>

                  {successData.boletoUrl && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-blue-800 mb-2">💰 Boleto Gerado</h3>
                      <p className="text-gray-600">Seu boleto foi gerado e está disponível.</p>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold mb-3">Compartilhar com Cliente</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Envie os documentos diretamente para seu cliente
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">Próximos passos:</h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-600">
                  <li>Guarde uma cópia da nota fiscal para seus registros</li>
                  {successData.boletoUrl && <li>O boleto vence em 3 dias úteis</li>}
                  <li>A nota fiscal já está disponível na sua lista de notas</li>
                  <li>Você pode compartilhar a nota com seu cliente</li>
                </ul>
              </div>
            </div>

            <div className="p-6 border-t bg-gray-50 flex justify-end gap-3">
              <Button
                variant="outline"
                // onClick={() => navigate({ to: "/dashboard/notas-fiscais" })}
              >
                Ver Todas as Notas
              </Button>
              <Button onClick={handleConcluir}>Emitir Nova Nota</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
