
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Calendar, FileText, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Checkbox from "@/utils/checkbox";
import { ClienteSelect } from "./prenchimento-dados/cliente-select";
import { DescricaoServicoInput } from "./prenchimento-dados/descricao-servico-input";
import { MunicipioSelect, useMunicipios } from "./prenchimento-dados/municipio-select";
import { NaturezaServicoSelectSimple } from "./prenchimento-dados/natureza-servico-select";
import { TipoServicoSelect } from "./prenchimento-dados/tipo-servico-select";
import { ValorTotalInput } from "./prenchimento-dados/valor-total-input";
import { httpClientInstance } from "@/services/httpClientInstance";
import { GenerateNFPreviewService } from "@/services/api/nota-fiscal/preview-nota.service";
import { createPDFUrl, downloadPDF, openPDFInNewTab, revokePDFUrl } from "@/utils/nota-fiscal/pdf-utils";
import { PreviewCard } from "./previwer-pdf/preview-card";


export default function EmitirNotaFiscal() {
  const navigate = useNavigate();
  const [customerCollectTaxes, setCustomerCollectTaxes] = useState(false);
  const [hasSchedule, setHasSchedule] = useState(false);
  const [isSaoPauloSelected, setIsSaoPauloSelected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState("form");

  const generateNFPreviewService = new GenerateNFPreviewService(httpClientInstance);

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

  const { isMunicipioSaoPaulo } = useMunicipios();

  useEffect(() => {
    if (formData.codigoMunicipio) {
      const isSaoPaulo = isMunicipioSaoPaulo(formData.codigoMunicipio);
      setIsSaoPauloSelected(isSaoPaulo);

      if (isSaoPaulo) {
        setFormData((prev) => ({
          ...prev,
          codigoTributacaoMunicipio: "",
          tipoServico: "",
        }));
      }
    } else {
      setIsSaoPauloSelected(false);
    }
  }, [formData.codigoMunicipio, isMunicipioSaoPaulo]);

  useEffect(() => {
    return () => {
      revokePDFUrl(pdfUrl);
    };
  }, [pdfUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      console.log("📋 Iniciando geração de preview...");

      if (!formData.clientId || !formData.codigoMunicipio || !formData.codigoTributacaoMunicipio || !formData.descricaoServico || !formData.valor) {
        alert("Preencha todos os campos obrigatórios");
        setIsLoading(false);
        return;
      }

      const valorNumerico = parseFloat(
        formData.valor.replace(/\./g, "").replace(",", ".")
      ) || 0;

      if (valorNumerico <= 0) {
        alert("O valor deve ser maior que zero");
        setIsLoading(false);
        return;
      }

      const previewPayload = {
        naturezaOperacao: Number(formData.naturezaDoServico),
        codigoMunicipio: formData.codigoMunicipio,
        codigoTributacaoMunicipio: formData.codigoTributacaoMunicipio,
        clientId: Number(formData.clientId),
        descricao: formData.descricaoServico.trim(),
        valorTotal: valorNumerico,
        recolherImposto: customerCollectTaxes,
        tipoServico: formData.tipoServico || undefined,
      };

      if (isSaoPauloSelected) {
        (previewPayload as any).aliqota = 5;
        (previewPayload as any).tipoServicoSP = formData.codigoTributacaoMunicipio;
      }

      console.log("📦 Payload para preview:", previewPayload);

      const token = localStorage.getItem("token") || undefined;

      console.log("⏳ Chamando serviço de preview...");
      const pdfBlob = await generateNFPreviewService.exec(previewPayload, token);

      console.log("✅ PDF gerado:", {
        tamanho: pdfBlob.size,
        tipo: pdfBlob.type
      });

      const url = createPDFUrl(pdfBlob);

      revokePDFUrl(pdfUrl);

      setPdfBlob(pdfBlob);
      setPdfUrl(url);
      setShowPreview(true);
      setActiveTab("preview");

      console.log("🎉 Preview criado com sucesso!");
      console.log("🔗 Blob URL:", url);

    } catch (err: any) {
      console.error("❌ Erro ao gerar pré-nota:", err);
      alert(`Erro: ${err.message || "Não foi possível gerar o preview"}`);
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
  };

  const handleConfirmEmit = () => {
    // Aqui você implementará o envio final da nota
    alert("Nota fiscal enviada com sucesso!");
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Button variant="ghost" onClick={() => navigate({ to: "/" })} className="gap-2 mb-4">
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
                  <ClienteSelect
                    value={formData.clientId}
                    onChange={(value) => handleInputChange("clientId", value)}
                  />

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
                    municipioId={formData.codigoMunicipio}
                    required
                    // isSaoPaulo={isSaoPauloSelected}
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
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  )}

                  <CardFooter className="px-0 pb-0 pt-6">
                    <div className="flex w-full justify-between">
                      <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard" })}>
                        Cancelar
                      </Button>

                      <Button type="submit" disabled={isLoading} className="min-w-[200px] gap-2">
                        {isLoading ? (
                          <>
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                            Gerando Preview...
                          </>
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
              onDownload={handleDownloadPDF}
              onOpenNewTab={handleOpenInNewTab}
              onClosePreview={handleClosePreview}
              onConfirmEmit={handleConfirmEmit}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
