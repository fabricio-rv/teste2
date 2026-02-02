import { BarChart3, Calculator, Calendar, Download, FileSpreadsheet, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Header } from "@/components/pro-labore/calcular/Header";
import { ModalAutomatico } from "@/components/pro-labore/calcular/ModalAutomatico";
import { useCalcularModal } from "@/components/pro-labore/calcular/useCalcularModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AlertBox from "@/utils/alertBox";
import Checkbox from "@/utils/checkbox";

export type DocumentoType = "envelope" | "relacao" | "relatorio";

type SimulacaoSocio = {
  id: number;
  nome: string;
  valorBruto: number;
  inss: number;
  ir: number;
  liquido: number;
};

export function CalcularPage() {
  const {
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    loading,
    error,
    socios,
    pdfUrls,
    gerarDocumentos,
    idEmpresa,
  } = useCalcularModal();

  const [showManualModal, setShowManualModal] = useState(false);
  const [showAutomaticoModal, setShowAutomaticoModal] = useState(false);
  const [gerarApenasEsteMes, setGerarApenasEsteMes] = useState(false);
  const [simulacoes, setSimulacoes] = useState<SimulacaoSocio[]>([]);
  const [documentoAtivo, setDocumentoAtivo] = useState<"envelope" | "relacao" | "relatorio">(
    "envelope",
  );

  const calcularINSS = (valor: number): number => {
    const teto = 8475.55;
    let inss = 0;

    if (valor <= 1621.0) inss = valor * 0.075;
    else if (valor <= 2902.84) inss = 1621.0 * 0.075 + (valor - 1621.0) * 0.09;
    else if (valor <= 4354.27)
      inss = 1621.0 * 0.075 + (2902.84 - 1621.0) * 0.09 + (valor - 2902.84) * 0.12;
    else if (valor <= teto)
      inss =
        1621.0 * 0.075 +
        (2902.84 - 1621.0) * 0.09 +
        (4354.27 - 2902.84) * 0.12 +
        (valor - 4354.27) * 0.14;
    else
      inss =
        1621.0 * 0.075 +
        (2902.84 - 1621.0) * 0.09 +
        (4354.27 - 2902.84) * 0.12 +
        (teto - 4354.27) * 0.14;

    return Math.round(inss * 100) / 100;
  };

  const calcularIRRF = (valor: number, inss: number): number => {
    const baseCalculo = valor - inss;

    if (valor <= 5000) {
      return 0;
    }

    let impostoTabela = 0;
    if (baseCalculo <= 2428.8) {
      impostoTabela = 0;
    } else if (baseCalculo <= 2826.65) {
      impostoTabela = baseCalculo * 0.075 - 182.16;
    } else if (baseCalculo <= 3751.05) {
      impostoTabela = baseCalculo * 0.15 - 394.16;
    } else if (baseCalculo <= 4664.68) {
      impostoTabela = baseCalculo * 0.225 - 675.49;
    } else {
      impostoTabela = baseCalculo * 0.275 - 908.73;
    }

    impostoTabela = Math.max(0, impostoTabela);

    if (valor <= 7350) {
      const redutor = 978.62 - 0.133145 * valor;
      const impostoComReducao = impostoTabela - redutor;
      return Math.max(0, Math.round(impostoComReducao * 100) / 100);
    }

    return Math.round(impostoTabela * 100) / 100;
  };

  const formatarReal = (valor: number): string => {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const validarPeriodo = (mes: number, ano: number): boolean => {
    const dataAtual = new Date();
    const anoAtual = dataAtual.getFullYear();
    const mesAtual = dataAtual.getMonth() + 1;

    if (ano > anoAtual) return false;
    if (ano === anoAtual && mes > mesAtual) return false;
    return true;
  };

  const handleModoManual = () => {
    if (!validarPeriodo(selectedMonth, selectedYear)) {
      toast.error("Período de Cálculo não disponível para o mês selecionado");
      return;
    }
    setShowManualModal(true);
  };

  const handleConfirmarManual = async () => {
    try {
      const respo = await gerarDocumentos(selectedMonth, selectedYear);
      if (respo.envelope.length !== 0) {
        setShowManualModal(false);
        setGerarApenasEsteMes(false);
        toast.success("Documentos gerados com sucesso!");
      }
    } catch (err) {
      console.error("Erro ao gerar documentos:", err);
      toast.error("Erro ao gerar documentos, tente novamente ou entre em contato com o suporte");
    }
  };

  const meses = [
    { label: "Janeiro", value: 1 },
    { label: "Fevereiro", value: 2 },
    { label: "Março", value: 3 },
    { label: "Abril", value: 4 },
    { label: "Maio", value: 5 },
    { label: "Junho", value: 6 },
    { label: "Julho", value: 7 },
    { label: "Agosto", value: 8 },
    { label: "Setembro", value: 9 },
    { label: "Outubro", value: 10 },
    { label: "Novembro", value: 11 },
    { label: "Dezembro", value: 12 },
  ];

  const anos = Array.from({ length: 9 }, (_, i) => new Date().getFullYear() - i);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    if (socios && socios.length > 0) {
      const novasSimulacoes: SimulacaoSocio[] = socios.map((socio) => {
        const valorBruto = socio.salario;
        const inss = calcularINSS(valorBruto);
        const ir = calcularIRRF(valorBruto, inss);
        const liquido = valorBruto - inss - ir;

        return {
          id: socio.id,
          nome: socio.nome,
          valorBruto,
          inss,
          ir,
          liquido,
        };
      });
      setSimulacoes(novasSimulacoes);
    }
  }, [socios]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <Header />

        <div className="bg-card rounded-xl border shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 border-b">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/20">
                <Calculator className="h-10 w-10 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Calcular Pró-labore</h1>
                <p className="text-muted-foreground mt-1">
                  Selecione o período e visualize a simulação antes de gerar os documentos
                </p>
              </div>
            </div>
          </div>

          <div className="p-6">
            {error && <AlertBox type="warning" message={`${error}`} />}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <div>
                  <CardHeader className="bg-muted/30">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-primary" />
                      <CardTitle className="text-xl">Selecione o Período</CardTitle>
                    </div>
                    <CardDescription>
                      Escolha o mês e ano para o cálculo do pró-labore
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <Label htmlFor="mes" className="text-base font-medium">
                          <span className="flex items-center gap-2">Mês</span>
                        </Label>
                        <Select
                          value={selectedMonth.toString()}
                          onValueChange={(value) => setSelectedMonth(parseInt(value, 10))}
                          disabled={loading}
                        >
                          <SelectTrigger id="mes" className="h-12">
                            <SelectValue placeholder="Selecione o mês" />
                          </SelectTrigger>
                          <SelectContent>
                            {meses.map((mes) => (
                              <SelectItem
                                key={mes.value}
                                value={mes.value.toString()}
                                className="py-3 hover:bg-green-500 hover:text-white focus:bg-green-500 focus:text-white cursor-pointer transition-colors duration-200"
                              >
                                {mes.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="ano" className="text-base font-medium">
                          Ano
                        </Label>
                        <Select
                          value={selectedYear.toString()}
                          onValueChange={(value) => setSelectedYear(parseInt(value, 10))}
                          disabled={loading}
                        >
                          <SelectTrigger id="ano" className="h-12">
                            <SelectValue placeholder="Selecione o ano" />
                          </SelectTrigger>
                          <SelectContent>
                            {anos.map((ano) => (
                              <SelectItem
                                key={ano}
                                value={ano.toString()}
                                className="py-3 hover:bg-green-500 hover:text-white focus:bg-green-500 focus:text-white cursor-pointer transition-colors duration-200"
                              >
                                {ano}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </div>

                {simulacoes.length > 0 && (
                  <div>
                    <CardHeader className="bg-muted/30">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5 text-primary" />
                        <CardTitle className="text-xl">Simulação dos Sócios</CardTitle>
                      </div>
                      <CardDescription>
                        Visualize os cálculos de INSS e IR para cada sócio
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {simulacoes.map((simulacao) => (
                          <Card
                            key={simulacao.id}
                            className="overflow-hidden hover:shadow-md transition-shadow duration-300"
                          >
                            <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 to-transparent">
                              <div className="flex items-center justify-between">
                                <CardTitle className="text-lg font-semibold truncate">
                                  {simulacao.nome}
                                </CardTitle>
                                <Badge variant="outline">Sócio</Badge>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-6">
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="bg-muted/30 p-3 rounded-lg">
                                    <div className="text-xs text-muted-foreground">Bruto</div>
                                    <div className="font-semibold">
                                      {formatarReal(simulacao.valorBruto)}
                                    </div>
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <div className="flex justify-between items-center">
                                    <span className="text-sm">INSS</span>
                                    <span className="font-medium text-destructive">
                                      - {formatarReal(simulacao.inss)}
                                    </span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span className="text-sm">IRRF</span>
                                    <span className="font-medium text-destructive">
                                      - {formatarReal(simulacao.ir)}
                                    </span>
                                  </div>
                                </div>

                                <Separator />
                                <div className="bg-muted/30 p-3 rounded-lg">
                                  <div className="text-xs text-muted-foreground">Líquido</div>
                                  <div className="font-semibold text-green-600">
                                    {formatarReal(simulacao.liquido)}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </CardContent>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <CardHeader className="bg-muted/30">
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="h-5 w-5 text-primary" />
                      <CardTitle className="text-xl">Modo de Geração</CardTitle>
                    </div>
                    <CardDescription>Escolha como deseja gerar os documentos</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-6">
                      <div className=" rounded-xl hover:border-primary/50 transition-colors duration-300 bg-card">
                        <div className="flex flex-col items-center text-center">
                          <div className="p-4 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-4">
                            <Calculator className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                          </div>
                          <h3 className="text-lg font-semibold mb-2">Modo Manual</h3>
                          <p className="text-muted-foreground text-sm mb-4">
                            Gere os documentos para um período específico
                          </p>
                          <Button
                            onClick={handleModoManual}
                            disabled={loading}
                            className="w-full hover:bg-green-600 hover:text-white hover:border-green-600 transition-colors duration-200"
                            variant="outline"
                            size="lg"
                          >
                            {loading ? (
                              <div className="flex items-center">
                                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                Processando...
                              </div>
                            ) : (
                              <>
                                <Calculator className="mr-2 h-4 w-4" />
                                Gerar Manualmente
                              </>
                            )}
                          </Button>
                        </div>
                      </div>

                      <div className=" rounded-xl hover:border-primary/50 transition-colors duration-300 bg-card">
                        <div className="flex flex-col items-center text-center">
                          <div className="p-4 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
                            <FileText className="h-8 w-8 text-green-600 dark:text-green-400" />
                          </div>
                          <h3 className="text-lg font-semibold mb-2">Modo Automático</h3>
                          <p className="text-muted-foreground text-sm mb-4">
                            Configure agendamento automático
                          </p>
                          <Button
                            onClick={() => setShowAutomaticoModal(true)}
                            disabled={loading}
                            className="w-full hover:bg-green-600 hover:text-white hover:border-green-600 transition-colors duration-200"
                            variant="outline"
                            size="lg"
                          >
                            <FileText className="mr-2 h-4 w-4" />
                            Configurar Automático
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </div>
              </div>
            </div>

            {pdfUrls && (pdfUrls.envelope || pdfUrls.relacao || pdfUrls.relatorio) && (
              <div className="mt-8">
                <Card className="border shadow-sm">
                  <CardHeader className="bg-muted/30">
                    <div className="flex items-center gap-2">
                      <Download className="h-5 w-5 text-primary" />
                      <CardTitle className="text-xl">Documentos Gerados</CardTitle>
                    </div>
                    <CardDescription>Visualize e baixe os documentos do pró-labore</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <Tabs
                      value={documentoAtivo}
                      onValueChange={(v: string) =>
                        setDocumentoAtivo(v as "envelope" | "relacao" | "relatorio")
                      }
                    >
                      <TabsList className="grid grid-cols-3 w-full">
                        {pdfUrls.envelope && (
                          <TabsTrigger
                            value="envelope"
                            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                          >
                            <FileText className="mr-2 h-4 w-4" />
                            Envelope
                          </TabsTrigger>
                        )}
                        {pdfUrls.relacao && (
                          <TabsTrigger
                            value="relacao"
                            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                          >
                            <FileText className="mr-2 h-4 w-4" />
                            Relação
                          </TabsTrigger>
                        )}
                        {pdfUrls.relatorio && (
                          <TabsTrigger
                            value="relatorio"
                            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                          >
                            <FileText className="mr-2 h-4 w-4" />
                            Relatório
                          </TabsTrigger>
                        )}
                      </TabsList>

                      {pdfUrls.envelope && (
                        <TabsContent value="envelope" className="mt-6">
                          <div className="border rounded-lg p-6">
                            <div className="flex justify-between items-center mb-6">
                              <div>
                                <h4 className="font-semibold text-lg">Envelope de Pagamento</h4>
                                <p className="text-sm text-muted-foreground">
                                  Documento para pagamento do pró-labore
                                </p>
                              </div>
                            </div>
                            <div className="border rounded-lg overflow-hidden">
                              <iframe
                                src={pdfUrls.envelope}
                                className="w-full h-[600px]"
                                title="Envelope de Pagamento"
                              />
                            </div>
                          </div>
                        </TabsContent>
                      )}

                      {pdfUrls.relacao && (
                        <TabsContent value="relacao" className="mt-6">
                          <div className="border rounded-lg p-6">
                            <div className="flex justify-between items-center mb-6">
                              <div>
                                <h4 className="font-semibold text-lg">Relação de Cálculo</h4>
                                <p className="text-sm text-muted-foreground">
                                  Detalhamento do cálculo do pró-labore
                                </p>
                              </div>
                            </div>
                            <div className="border rounded-lg overflow-hidden">
                              <iframe
                                src={pdfUrls.relacao}
                                className="w-full h-[600px]"
                                title="Relação de Cálculo"
                              />
                            </div>
                          </div>
                        </TabsContent>
                      )}

                      {pdfUrls.relatorio && (
                        <TabsContent value="relatorio" className="mt-6">
                          <div className="border rounded-lg p-6">
                            <div className="flex justify-between items-center mb-6">
                              <div>
                                <h4 className="font-semibold text-lg">Relatório Líquido</h4>
                                <p className="text-sm text-muted-foreground">
                                  Resumo dos valores líquidos do pró-labore
                                </p>
                              </div>
                            </div>
                            <div className="border rounded-lg overflow-hidden">
                              <iframe
                                src={pdfUrls.relatorio}
                                className="w-full h-[600px]"
                                title="Relatório Líquido"
                              />
                            </div>
                          </div>
                        </TabsContent>
                      )}
                    </Tabs>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>

      <Dialog open={showManualModal} onOpenChange={setShowManualModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Modo Manual
            </DialogTitle>
            <DialogDescription>
              Confirme as opções para geração manual dos documentos
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <div className="flex items-center space-x-3 p-4 border rounded-lg bg-background">
              <Checkbox
                checked={gerarApenasEsteMes}
                onChange={(checked) => setGerarApenasEsteMes(checked as boolean)}
                variant="white"
              />
              <div className="space-y-0.5">
                <Label htmlFor="gerarApenasEsteMes" className="font-medium cursor-pointer">
                  Gerar apenas este mês
                </Label>
              </div>
            </div>
          </div>

          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowManualModal(false)}
              disabled={loading}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleConfirmarManual}
              disabled={!gerarApenasEsteMes || loading}
              className="flex-1"
            >
              {loading ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Gerando...
                </>
              ) : (
                "Confirmar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ModalAutomatico
        open={showAutomaticoModal}
        onOpenChange={setShowAutomaticoModal}
        idEmpresa={idEmpresa}
      />
    </div>
  );
}
