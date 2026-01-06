import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PDFViewer } from "./PDFViewer";
import { EmptyPreview } from "./EmptyPreview";

interface PreviewCardProps {
    showPreview: boolean;
    pdfBlob: Blob | null;
    pdfUrl: string | null;
    activeTab: string;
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
    onDownload,
    onOpenNewTab,
    onClosePreview,
    onConfirmEmit,
    title = "Pré-visualização da Nota Fiscal",
}: PreviewCardProps) {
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

                        <div className="p-4 border-t bg-gray-50">
                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    onClick={onClosePreview}
                                    className="flex-1"
                                >
                                    Corrigir Dados
                                </Button>
                                <Button
                                    onClick={onConfirmEmit}
                                    className="flex-1"
                                    type="submit"
                                >
                                    Confirmar e Emitir
                                </Button>
                            </div>
                        </div>
                    </>
                ) : (
                    <EmptyPreview />
                )}
            </CardContent>
        </Card>
    );
}