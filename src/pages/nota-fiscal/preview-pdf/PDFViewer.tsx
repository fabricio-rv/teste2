import { ExternalLink, FileText, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface PDFViewerProps {
  dataUrl?: string;
  pdfBlob: Blob | null;
  pdfUrl: string | null;
  title?: string;
  onOpenNewTab: () => void;
  onClose?: () => void;
  showCloseButton?: boolean;
}

export function PDFViewer({
  dataUrl,
  pdfBlob,
  pdfUrl,
  title = "Pré-visualização",
  onOpenNewTab,
}: PDFViewerProps) {
  const [iframeKey, setIframeKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const displayUrl = dataUrl || pdfUrl;

  useEffect(() => {
    if (displayUrl) {
      setIsLoading(true);
      setIframeKey((prev) => prev + 1);

      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [displayUrl]);

  if (!displayUrl) {
    return (
      <div className="flex items-center justify-center h-full min-h-[600px]">
        <div className="text-center">
          <FileText className="h-16 w-16 text-gray-400 mb-4 mx-auto" />
          <p className="text-muted-foreground">Nenhum PDF disponível para visualização</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[600px]">
        <div className="text-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto mb-4" />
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
          <Button variant="outline" size="sm" onClick={onOpenNewTab} className="gap-2">
            <ExternalLink className="h-4 w-4" />
            Abrir em nova aba
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative bg-gray-100">
        <iframe
          key={`pdf-iframe-${iframeKey}`}
          src={displayUrl}
          title={title}
          className="w-full h-full min-h-[600px] border-0"
          style={{ minHeight: "600px" }}
          onLoad={() => {
            setIsLoading(false);
          }}
          onError={(e) => {
            console.error("❌ Erro ao carregar iframe:", e);
            setIsLoading(false);
          }}
        >
          <div className="flex flex-col items-center justify-center h-full p-8">
            <FileText className="h-16 w-16 text-gray-400 mb-4" />
            <p className="text-gray-600 mb-2 text-center">
              Seu navegador não suporta visualização embutida de PDFs.
              <br />
              Por favor, use os botões acima para visualizar o documento.
            </p>
          </div>
        </iframe>

        {pdfBlob && (
          <div className="absolute bottom-4 right-4 bg-black/70 text-white text-xs p-2 rounded">
            PDF: {Math.round((pdfBlob.size || 0) / 1024)} KB
          </div>
        )}
      </div>
    </div>
  );
}
