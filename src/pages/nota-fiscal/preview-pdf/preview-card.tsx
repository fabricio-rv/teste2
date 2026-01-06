
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { calcularValorComDesconto, podeGerarBoleto } from "@/utils/nota-fiscal/pdf-utils";
import { PDFViewer } from "./PDFViewer";
import Checkbox from "@/utils/checkbox";
import AlertBox from "@/utils/alertBox";

interface PreviewCardProps {
    showPreview: boolean;
    pdfBlob: Blob | null;
    pdfUrl: string | null;
    activeTab: string;
    valorTotal: number;
    hasSchedule: boolean;
    generateBoleto: boolean;
    setGenerateBoleto: (value: boolean) => void;
    temChaveStripe: boolean;
    planoCompativel: boolean;
    loading: boolean;
    onDownload: () => void;
    onOpenNewTab: () => void;
    onClosePreview: () => void;
    onConfirmEmit: () => void;
    title?: string;
}

export function PreviewCard({
    showPreview,
    pdfBlob,
    pdfUrl,
    valorTotal = 0,
    hasSchedule = false,
    generateBoleto,
    setGenerateBoleto,
    temChaveStripe = false,
    planoCompativel = false,
    loading = false,
    onDownload,
    onOpenNewTab,
    onClosePreview,
    onConfirmEmit,
    title = "Pré-visualização da Nota Fiscal",
}: PreviewCardProps) {
    const podeGerar = podeGerarBoleto(
        valorTotal,
        hasSchedule,
        temChaveStripe,
        planoCompativel
    );

    const valorComDesconto = calcularValorComDesconto(valorTotal);

    return (
        <Card className="h-full">
            <CardContent className="p-0 h-full flex flex-col">
                {showPreview && pdfBlob && pdfUrl ? (
                    <>
                        <PDFViewer
                            pdfBlob={pdfBlob}
                            pdfUrl={pdfUrl}
                            title={title}
                            onDownload={onDownload}
                            onOpenNewTab={onOpenNewTab}
                        />

                        <div className="p-4 border-t border-b bg-gray-50 space-y-4">
                            <div className="space-y-3">
                                {podeGerar ? (
                                    <>
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                checked={generateBoleto}
                                                onChange={(checked) =>
                                                    setGenerateBoleto(checked === true)
                                                }
                                            >
                                                {" "}
                                            </Checkbox>
                                            <Label
                                                htmlFor="generate-boleto"
                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                            >
                                                Deseja gerar um boleto para esta nota?
                                            </Label>
                                        </div>

                                        {generateBoleto && (
                                            <AlertBox
                                                type="warning"
                                                message={`O valor a ser recebido pelo boleto é de R$ ${valorComDesconto.toFixed(2)} (valor original de R$ ${valorTotal.toFixed(2)} menos R$ 3.45 de taxa)`}
                                            />
                                        )}
                                    </>
                                ) : (
                                    <AlertBox
                                        type="info"
                                        message={
                                            !planoCompativel
                                                ? "Seu plano não é compatível com a geração de boleto. Faça um upgrade para utilizar esta funcionalidade."
                                                : !temChaveStripe
                                                    ? "Não é possível gerar boletos. Configuração de pagamento não encontrada. Acesse a opção Ajustes e habilite o boleto."
                                                    : valorTotal < 5
                                                        ? "Não é possível gerar boletos para notas com valor inferior a R$ 5,00."
                                                        : "Não é possível gerar boletos para notas agendadas."
                                        }
                                    />
                                )}
                            </div>


                        </div>

                        <div className="p-4 bg-gray-50 space-y-3">
                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    onClick={onClosePreview}
                                    className="flex-1"
                                    disabled={loading}
                                >
                                    Corrigir Dados
                                </Button>
                                <Button
                                    onClick={onConfirmEmit}
                                    className="flex-1"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
                                            Processando...
                                        </>
                                    ) : (
                                        <>
                                            Confirmar e Emitir
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </>
                ) : (
                    <></>
                )}
            </CardContent>
        </Card>
    );
}