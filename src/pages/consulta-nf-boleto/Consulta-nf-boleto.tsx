
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpDown,
  Calendar,
  ExternalLink,
  Eye,
  FileText,
  RefreshCw,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import FilterByPeriod from "@/components/consulta-nf-boleto/FilterByPeriod";
import HeaderListarNotaFiscal from "@/components/consulta-nf-boleto/HeaderListarNotaFiscal";
import ItemNotaFiscalModal from "@/components/consulta-nf-boleto/ItemNotaFiscal";
import { useListNFModel } from "@/components/consulta-nf-boleto/useListNFModel";
import LoadingOverlay from "@/components/loading/LoadingOverlay";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { BoletoEmitidoDTO, NotaFiscal } from "@/DTO/nota-fiscal/lista-nf";

export default function ListNFPage() {
  const navigate = useNavigate();

  // Use o hook
  const {
    notas,
    //handleEndReached,
    isFetching,
    //isFetchingNextPage,
    refetch,
    // totalValid,
    totalCancelled,
    selectedPeriod,
    setSelectedPeriod,
    search,
    setSearch,
    loadingAction,
    handleShareViaWhatsApp,
    handleShareViaEmail,
    handleDownloadNotaFiscal,
    handleSendBoletoWhatsApp,
    handleSendBoletoEmail,
    handleDownloadBoleto,
    handleCancelNotaFiscal,
    handleReemitirBoleto,
    isCancelling,
    listaAgendados,
    getUltimoBoleto,
  } = useListNFModel();

  const [sortOption, setSortOption] = useState<"data" | "numeroDesc" | "numeroAsc">("data");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const notasOrdenadas = useMemo(() => {
    const clone = [...notas];

    const safeDate = (value: string) => new Date(value).getTime();

    switch (sortOption) {
      case "numeroDesc":
        return clone.sort((a, b) => {
          const numA = parseInt(a.numeroNota) || 0;
          const numB = parseInt(b.numeroNota) || 0;
          if (numA === numB) return safeDate(b.dataEmissao) - safeDate(a.dataEmissao);
          return numB - numA;
        });
      case "numeroAsc":
        return clone.sort((a, b) => {
          const numA = parseInt(a.numeroNota) || 0;
          const numB = parseInt(b.numeroNota) || 0;
          if (numA === numB) return safeDate(a.dataEmissao) - safeDate(b.dataEmissao);
          return numA - numB;
        });
      default:
        return clone.sort((a, b) => safeDate(b.dataEmissao) - safeDate(a.dataEmissao));
    }
  }, [notas, sortOption]);

  const notasFiltradas = notasOrdenadas; 

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleDownload = async (nota: NotaFiscal) => {
    await handleDownloadNotaFiscal(parseInt(nota.id));
  };

  const handleCancel = async (nota: NotaFiscal) => {
    await handleCancelNotaFiscal(parseInt(nota.numeroNota));
  };

  const handleReemitir = async (nota: NotaFiscal, descricao: string) => {
    await handleReemitirBoleto(parseInt(nota.id), descricao);
  };

  const loadingStates = {
    nfWhatsApp: loadingAction?.type === "nf-whatsapp",
    nfEmail: loadingAction?.type === "nf-email",
    download: loadingAction?.type === "download",
    boletoWhatsApp: loadingAction?.type === "boleto-whatsapp",
    boletoEmail: loadingAction?.type === "boleto-email",
    boletoDownload: loadingAction?.type === "boleto-email",
    cancel: isCancelling,
    reemitirBoleto: loadingAction?.type === "reemitir",
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <LoadingOverlay
        visible={isCancelling || isFetching}
        text={isCancelling ? "Cancelando nota fiscal..." : "Carregando..."}
      />

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Header com botão de voltar */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate({ to: "/dashboard" })}
            className="gap-2 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para o dashboard
          </Button>

          <header className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-primary/10">
                <FileText className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Notas Fiscais</h1>
                <p className="text-muted-foreground">
                  Gerencie e visualize todas as notas fiscais emitidas
                </p>
              </div>
            </div>
          </header>
        </div>

        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Filtros</CardTitle>
            <CardDescription>
              Filtre as notas fiscais por período e busque por cliente ou número
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <FilterByPeriod selectedPeriod={selectedPeriod} setSelectedPeriod={setSelectedPeriod} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Buscar por razão social, CNPJ ou CPF"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 h-11"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground whitespace-nowrap">
                  Ordenar por:
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="gap-2 w-full justify-start">
                      <ArrowUpDown className="h-4 w-4" />
                      <span className="truncate">
                        {sortOption === "data" && "Data (recentes)"}
                        {sortOption === "numeroDesc" && "Número (decrescente)"}
                        {sortOption === "numeroAsc" && "Número (crescente)"}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem onClick={() => setSortOption("data")} className="gap-2">
                      <Calendar className="h-4 w-4" />
                      Data (mais recentes primeiro)
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortOption("numeroDesc")} className="gap-2">
                      <ArrowUpDown className="h-4 w-4" />
                      Número (maior para menor)
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortOption("numeroAsc")} className="gap-2">
                      <ArrowUpDown className="h-4 w-4" />
                      Número (menor para maior)
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardContent>
        </Card>

        <HeaderListarNotaFiscal
          TotalNotas={notasFiltradas.length}
          TotalNotasCanceladas={totalCancelled}
          listaAgendados={listaAgendados}
        />

        <Card className="border shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30 border-b">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle>Lista de Notas Fiscais</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <span>{notasFiltradas.length} notas encontradas</span>
                  {search && (
                    <>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-primary font-medium">"{search}"</span>
                    </>
                  )}
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={handleRefresh}
                  disabled={isRefreshing || isFetching}
                  className="gap-2"
                >
                  <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                  {isRefreshing ? "Atualizando..." : "Atualizar"}
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {notasFiltradas.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="max-w-md mx-auto">
                  <FileText className="h-20 w-20 mx-auto text-muted-foreground mb-6 opacity-40" />
                  <h3 className="text-xl font-semibold mb-3">
                    {search ? "Nenhuma nota encontrada" : "Nenhuma nota fiscal cadastrada"}
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    {search
                      ? "Não encontramos notas que correspondam à sua busca. Tente outros termos ou ajuste os filtros."
                      : "Parece que você ainda não emitiu nenhuma nota fiscal. Comece agora para gerenciar suas finanças."}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    {search && (
                      <Button variant="outline" onClick={() => setSearch("")} className="gap-2">
                        <Search className="h-4 w-4" />
                        Limpar busca
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                      <TableHead className="font-semibold text-foreground">Nº Nota</TableHead>
                      <TableHead className="font-semibold text-foreground">Cliente</TableHead>
                      <TableHead className="font-semibold text-foreground">Data Emissão</TableHead>
                      <TableHead className="font-semibold text-foreground">Valor</TableHead>
                      <TableHead className="font-semibold text-foreground">Status</TableHead>
                      <TableHead className="font-semibold text-foreground text-right">
                        Ações
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {notasFiltradas.map((nota) => {
                      const ultimoBoleto = getUltimoBoleto(nota.boletosEmitidos as BoletoEmitidoDTO[]);
                      const hasBoleto = !!ultimoBoleto;
                      return (
                        <TableRow key={nota.id} className="group hover:bg-muted/20">
                          <TableCell className="font-mono font-bold">
                            <div className="flex items-center gap-2">
                              {nota.numeroNota}
                              <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">{nota.nomeCliente}</div>
                            <div className="text-xs text-muted-foreground font-mono mt-1">
                              ID: {nota.clienteId}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">
                              {new Date(nota.dataEmissao).toLocaleDateString("pt-BR")}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(nota.dataEmissao).toLocaleTimeString("pt-BR", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                          </TableCell>
                          <TableCell className="font-bold">
                            <div className="flex items-baseline">
                              <span className="text-sm text-muted-foreground mr-1">R$</span>
                              <span className="text-lg">
                                {nota.servico_Valores_ValorLiquidoNfse.toLocaleString("pt-BR", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <Badge
                                variant={
                                  nota.status === "CANCELED"
                                    ? "outline"
                                    : nota.status === "PENDING"
                                      ? "outline"
                                      : "default"
                                }
                                className="font-medium w-fit"
                              >
                                {nota.status === "CANCELED"
                                  ? "Cancelada"
                                  : nota.status === "PENDING"
                                    ? "Pendente"
                                    : "Emitida"}
                              </Badge>
                              {hasBoleto && (
                                <Badge variant="secondary" className="text-xs w-fit">
                                  Com boleto
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <ItemNotaFiscalModal
                              nota={nota}
                              ultimoBoleto={ultimoBoleto}
                              onShareViaWhatsApp={() => handleShareViaWhatsApp(parseInt(nota.id))}
                              onShareViaEmail={() => handleShareViaEmail(parseInt(nota.id))}
                              onDownload={() => handleDownloadNotaFiscal(parseInt(nota.id))}
                              onCancel={() => handleCancel(nota)}
                              onShareBoletoWhatsApp={(notaParam) => {
                                if (ultimoBoleto?.pdfUrl) {
                                  handleSendBoletoWhatsApp(
                                    parseInt(notaParam.id),
                                    ultimoBoleto.pdfUrl,
                                  );
                                }
                              }}
                              onShareBoletoEmail={(link, notaParam) => {
                                handleSendBoletoEmail(link, parseInt(notaParam.id));
                              }}
                              loadingStates={loadingStates}
                              onShareBoleto={(link, notaParam) => {
                                handleDownloadBoleto(link, notaParam);
                              }}
                              loadingStates={loadingStates}
                              onReemitirBoleto={(notaParam, descricao) =>
                                //console.log("notaParam", notaParam)
                                handleReemitirBoleto(parseInt(notaParam.id), descricao, notaParam)
                              }
                            >
                           
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">Ver detalhes</span>
                              </Button>
                            </ItemNotaFiscalModal>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t bg-muted/10">
                  <div className="text-sm text-muted-foreground">
                    Mostrando <span className="font-semibold">{notasFiltradas.length}</span> nota
                    {notasFiltradas.length !== 1 ? "s" : ""}
                  </div>

                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}