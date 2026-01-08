import { format, isValid, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  AlertCircle,
  BarChart,
  CheckCircle,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Mail,
  MessageCircle,
  Printer,
  Receipt,
  RefreshCw,
  Trash2,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { BoletoEmitidoDTO, NotaFiscal } from "@/DTO/nota-fiscal/lista-nf";
import { cn } from "@/lib/utils";

interface ItemNotaFiscalModalProps {
  nota: NotaFiscal;
  ultimoBoleto: BoletoEmitidoDTO;
  children: React.ReactNode;
  onShareViaWhatsApp: () => Promise<void>;
  onShareViaEmail: () => Promise<void>;
  onDownload: () => Promise<void>;
  onCancel: () => Promise<void>;
  onReemitirBoleto: (nota: NotaFiscal, descricao: string) => Promise<void>;
  onShareBoletoWhatsApp: (nota: NotaFiscal) => Promise<void>;
  onShareBoletoEmail: (link: string, nota: NotaFiscal) => Promise<void>;
  loadingStates?: {
    nfWhatsApp: boolean;
    nfEmail: boolean;
    download: boolean;
    boletoWhatsApp: boolean;
    boletoEmail: boolean;
    cancel: boolean;
    reemitirBoleto: boolean;
  };
}

export default function ItemNotaFiscalModal({
  nota,
  ultimoBoleto,
  children,
  onShareViaWhatsApp,
  onShareViaEmail,
  onDownload,
  onCancel,
  onReemitirBoleto,
  onShareBoletoWhatsApp,
  onShareBoletoEmail,
  loadingStates = {
    nfWhatsApp: false,
    nfEmail: false,
    download: false,
    boletoWhatsApp: false,
    boletoEmail: false,
    cancel: false,
    reemitirBoleto: false,
  },
}: ItemNotaFiscalModalProps) {
  const [open, setOpen] = useState(false);
  const [showReemitirDialog, setShowReemitirDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showPrazoDialog, setShowPrazoDialog] = useState(false);
  const [descricao, setDescricao] = useState("");
  const [descricaoError, setDescricaoError] = useState("");

  // Formatação
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      if (!isValid(date)) return "Data inválida";
      return format(date, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
    } catch {
      return "Data inválida";
    }
  };

  const getStatusInfo = () => {
    switch (nota.status) {
      case "PENDING":
        return {
          label: "Pendente",
          variant: "outline" as const,
          icon: Clock,
          color: "text-amber-600",
        };
      case "EMITIDA":
        return {
          label: "Emitida",
          variant: "default" as const,
          icon: CheckCircle,
          color: "text-green-600",
        };
      case "CANCELED":
        return {
          label: "Cancelada",
          variant: "outline" as const,
          icon: XCircle,
          color: "text-red-600",
        };
      default:
        return {
          label: "Desconhecido",
          variant: "outline" as const,
          icon: AlertCircle,
          color: "text-gray-600",
        };
    }
  };

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;
  const hasBoleto = !!ultimoBoleto;
  const isDentroPrazoCancelamento = true;
  const podeCancelar = nota.status === "EMITIDA" && isDentroPrazoCancelamento;
  const podeReemitir = hasBoleto && nota.status === "EMITIDA";

  const validarDescricao = () => {
    if (!descricao.trim()) {
      setDescricaoError("A descrição é obrigatória");
      return false;
    }
    if (descricao.trim().length < 5) {
      setDescricaoError("A descrição deve ter pelo menos 5 caracteres");
      return false;
    }
    setDescricaoError("");
    return true;
  };

  const handleCancelClick = () => {
    if (!podeCancelar) {
      setShowPrazoDialog(true);
      return;
    }
    setShowCancelDialog(true);
  };

  const confirmCancel = async () => {
    await onCancel();
    setShowCancelDialog(false);
    setOpen(false);
  };

  const handleReemitirBoletoConfirm = async () => {
    if (validarDescricao()) {
      await onReemitirBoleto(nota, descricao);
      setShowReemitirDialog(false);
      setDescricao("");
    }
  };

  const handleDownloadBoleto = () => {
    if (ultimoBoleto?.pdfUrl) {
      const a = document.createElement("a");
      a.href = ultimoBoleto.pdfUrl;
      a.download = `Boleto_${nota.numeroNota}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{children}</DialogTrigger>

        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-2xl flex items-center gap-3">
                  <FileText className="h-6 w-6 text-primary" />
                  Nota Fiscal #{nota.numeroNota}
                </DialogTitle>
                <DialogDescription className="flex items-center gap-2 mt-2">
                  <Badge variant={statusInfo.variant} className="gap-1">
                    <StatusIcon className="h-3 w-3" />
                    {statusInfo.label}
                  </Badge>
                  <span>•</span>
                  <span>Emitida em {formatDate(nota.dataEmissao)}</span>
                </DialogDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} />
            </div>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 py-4">
            <div className="lg:col-span-2 space-y-6">
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <BarChart className="h-4 w-4" />
                  Informações do Cliente
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Nome/Razão Social</p>
                    <p className="font-medium">{nota.nomeCliente}</p>
                  </div>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Receipt className="h-4 w-4" />
                  Valores da Nota Fiscal
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Valor Líquido</p>
                    <p className="text-2xl font-bold text-primary">
                      {formatCurrency(nota.servico_Valores_ValorLiquidoNfse)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Número da Nota</p>
                    <p className="text-xl font-mono font-bold">{nota.numeroNota}</p>
                  </div>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-4">Ações Disponíveis</h3>

                <div className="mb-6">
                  <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    NOTA FISCAL
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onShareViaWhatsApp}
                      disabled={loadingStates.nfWhatsApp}
                      className="gap-2"
                    >
                      {loadingStates.nfWhatsApp ? (
                        <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <MessageCircle className="h-4 w-4" />
                      )}
                      WhatsApp
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onShareViaEmail}
                      disabled={loadingStates.nfEmail}
                      className="gap-2"
                    >
                      {loadingStates.nfEmail ? (
                        <div className="h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Mail className="h-4 w-4" />
                      )}
                      E-mail
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onDownload}
                      disabled={loadingStates.download}
                      className="gap-2"
                    >
                      {loadingStates.download ? (
                        <div className="h-4 w-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                      Download
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.print()}
                      className="gap-2"
                    >
                      <Printer className="h-4 w-4" />
                      Imprimir
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(nota.numeroNota);
                        alert("Número da nota copiado!");
                      }}
                      className="gap-2"
                    >
                      <Copy className="h-4 w-4" />
                      Copiar Nº
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCancelClick}
                      disabled={!podeCancelar || loadingStates.cancel}
                      className={cn(
                        "gap-2",
                        podeCancelar && "border-red-200 text-red-600 hover:bg-red-50",
                        !podeCancelar && "opacity-50",
                      )}
                    >
                      {loadingStates.cancel ? (
                        <div className="h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                      Cancelar
                    </Button>
                  </div>
                </div>

                {hasBoleto && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                      <Receipt className="h-4 w-4" />
                      BOLETO BANCÁRIO
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onShareBoletoWhatsApp(nota)}
                        disabled={loadingStates.boletoWhatsApp}
                        className="gap-2"
                      >
                        {loadingStates.boletoWhatsApp ? (
                          <div className="h-4 w-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <MessageCircle className="h-4 w-4" />
                        )}
                        WhatsApp
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onShareBoletoEmail(ultimoBoleto.pdfUrl, nota)}
                        disabled={loadingStates.boletoEmail}
                        className="gap-2"
                      >
                        {loadingStates.boletoEmail ? (
                          <div className="h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Mail className="h-4 w-4" />
                        )}
                        E-mail
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDownloadBoleto}
                        className="gap-2"
                      >
                        <Download className="h-4 w-4" />
                        Baixar
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(ultimoBoleto.pdfUrl, "_blank")}
                        className="gap-2"
                      >
                        <ExternalLink className="h-4 w-4" />
                        2ª Via
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowReemitirDialog(true)}
                        disabled={!podeReemitir}
                        className="gap-2"
                      >
                        <RefreshCw className="h-4 w-4" />
                        Reemitir
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (ultimoBoleto?.codigoBarra) {
                            navigator.clipboard.writeText(ultimoBoleto.codigoBarra);
                            alert("Código de barras copiado!");
                          }
                        }}
                        className="gap-2"
                      >
                        <Copy className="h-4 w-4" />
                        Copiar Código
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              {hasBoleto && (
                <div className="border rounded-lg p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Receipt className="h-4 w-4" />
                    Informações do Boleto
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Emitido em</p>
                      <p className="font-medium">{formatDate(ultimoBoleto.emitidoEm)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Link do Boleto</p>
                      <a
                        href={ultimoBoleto.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-sm break-all"
                      >
                        {ultimoBoleto.pdfUrl}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3">Timeline</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <p className="font-medium">Nota Fiscal Emitida</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(nota.dataEmissao)}
                      </p>
                    </div>
                  </div>

                  {hasBoleto && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <p className="font-medium">Boleto Gerado</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(ultimoBoleto.emitidoEm)}
                        </p>
                      </div>
                    </div>
                  )}

                  {nota.status === "CANCELED" && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                      <div>
                        <p className="font-medium">Nota Cancelada</p>
                        <p className="text-sm text-muted-foreground">Data do cancelamento</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showReemitirDialog} onOpenChange={setShowReemitirDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              Reemitir Boleto
            </DialogTitle>
            <DialogDescription>
              Será gerado um novo boleto com vencimento para os próximos 3 dias úteis.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição da Reemissão *</Label>
              <Textarea
                id="descricao"
                placeholder="Digite a descrição para a reemissão do boleto..."
                value={descricao}
                onChange={(e) => {
                  setDescricao(e.target.value);
                  if (descricaoError && e.target.value.trim()) {
                    setDescricaoError("");
                  }
                }}
                className={cn("min-h-[100px]", descricaoError && "border-red-500")}
                maxLength={250}
              />
              {descricaoError && <p className="text-sm text-red-500">{descricaoError}</p>}
              <p className="text-xs text-muted-foreground text-right">
                {descricao.length}/250 caracteres
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowReemitirDialog(false);
                setDescricao("");
                setDescricaoError("");
              }}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleReemitirBoletoConfirm}
              disabled={!descricao.trim() || loadingStates.reemitirBoleto}
            >
              {loadingStates.reemitirBoleto ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Processando...
                </>
              ) : (
                "Reemitir Boleto"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo de Cancelamento */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Cancelar Nota Fiscal
            </DialogTitle>
            <DialogDescription>
              Tem certeza de que deseja cancelar esta nota fiscal #{nota.numeroNota}? Esta ação não
              pode ser desfeita.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
              Não cancelar
            </Button>
            <Button
              onClick={confirmCancel}
              className="bg-red-600 hover:bg-red-700"
              disabled={loadingStates.cancel}
            >
              {loadingStates.cancel ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Cancelando...
                </>
              ) : (
                "Sim, cancelar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo de Prazo Expirado */}
      <Dialog open={showPrazoDialog} onOpenChange={setShowPrazoDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <AlertCircle className="h-5 w-5" />
              Prazo Expirado
            </DialogTitle>
            <DialogDescription className="space-y-3">
              <p>O prazo para cancelamento desta nota fiscal expirou.</p>
              <p>
                O cancelamento via aplicativo só é permitido até o 3º dia útil do mês seguinte à
                emissão para garantir a correta apuração dos impostos (Simples Nacional).
              </p>
              <p className="font-medium">
                Para cancelar esta nota, entre em contato com o suporte.
              </p>
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button onClick={() => setShowPrazoDialog(false)}>Entendi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
