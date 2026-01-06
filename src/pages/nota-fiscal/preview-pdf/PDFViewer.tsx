import { Download, ExternalLink, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PDFViewerProps {
    pdfBlob: Blob | null;
    pdfUrl: string | null;
    title?: string;
    onDownload: () => void;
    onOpenNewTab: () => void;
    onClose?: () => void;
    showCloseButton?: boolean;
}

export function PDFViewer({
    pdfBlob,
    pdfUrl,
    title = "Pré-visualização",
    onDownload,
    onOpenNewTab,
    onClose,
    showCloseButton = false,
}: PDFViewerProps) {
    if (!pdfUrl || !pdfBlob) {
        return (
            <div className="flex items-center justify-center h-full min-h-[600px]">
                <div className="text-center">
                    <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
                    <p className="text-muted-foreground">Carregando pré-visualização...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col">

            <div className="flex items-center justify-between p-4 border-b bg-gray-50">
                <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold">{title}</h2>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onDownload}
                        className="gap-1"
                    >
                        <Download className="h-4 w-4" />
                        Baixar
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onOpenNewTab}
                        className="gap-1"
                    >
                        <ExternalLink className="h-4 w-4" />
                        Abrir
                    </Button>
                    {showCloseButton && onClose && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onClose}
                            className="gap-1"
                        >
                            Fechar
                        </Button>
                    )}
                </div>
            </div>

            <div className="flex-1 overflow-hidden relative bg-gray-100">
                <div className="w-full h-full">
                    <object
                        data={pdfUrl}
                        type="application/pdf"
                        className="w-full h-full min-h-[600px]"
                        aria-label={title}
                    >
                        <div className="flex flex-col items-center justify-center h-full p-8">
                            <FileText className="h-16 w-16 text-gray-400 mb-4" />
                            <p className="text-gray-600 mb-2">
                                Não foi possível exibir o PDF no navegador
                            </p>
                            <div className="flex gap-3 mt-4">
                                <Button
                                    variant="outline"
                                    onClick={onOpenNewTab}
                                    className="gap-2"
                                >
                                    <ExternalLink className="h-4 w-4" />
                                    Abrir em nova aba
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={onDownload}
                                    className="gap-2"
                                >
                                    <Download className="h-4 w-4" />
                                    Fazer download
                                </Button>
                            </div>
                        </div>
                    </object>
                </div>

                <div className="absolute bottom-4 right-4 bg-black/70 text-white text-xs p-2 rounded">
                    PDF: {Math.round((pdfBlob.size || 0) / 1024)} KB
                </div>
            </div>
        </div>
    );
}