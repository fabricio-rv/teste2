import { CreditCard, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShareButtons } from "./share-buttons";

interface NotaFiscalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notaId: number;
  notaPdfUrl?: string;
  boletoPdfUrl?: string;
}

export function NotaFiscalModal({
  open,
  onOpenChange,
  notaId,
  notaPdfUrl,
  boletoPdfUrl,
}: NotaFiscalModalProps) {
  const [activeTab, setActiveTab] = useState("nota");
  const [notaIframeKey, setNotaIframeKey] = useState(0);
  const [boletoIframeKey, setBoletoIframeKey] = useState(0);

  // Reset tabs quando o modal abre
  useEffect(() => {
    if (open) {
      setActiveTab("nota");
      setNotaIframeKey((prev) => prev + 1);
      if (boletoPdfUrl) {
        setBoletoIframeKey((prev) => prev + 1);
      }
    }
  }, [open, boletoPdfUrl]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-3 border-b">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <FileText className="h-6 w-6" />
                Documentos Gerados
              </DialogTitle>
              <DialogDescription>
                Nota fiscal emitida com sucesso
                {boletoPdfUrl && " • Boleto gerado"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden p-6 pt-3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="grid grid-cols-2 mb-4">
              <TabsTrigger value="nota" className="gap-2">
                <FileText className="h-4 w-4" />
                Nota Fiscal
              </TabsTrigger>
              {boletoPdfUrl && (
                <TabsTrigger value="boleto" className="gap-2">
                  <CreditCard className="h-4 w-4" />
                  Boleto
                </TabsTrigger>
              )}
            </TabsList>

            <div className="flex-1 overflow-hidden border rounded-lg bg-gray-50">
              <TabsContent value="nota" className="h-full m-0 p-0">
                {notaPdfUrl ? (
                  <iframe
                    key={notaIframeKey}
                    id="nota-iframe"
                    src={notaPdfUrl}
                    className="w-full h-full min-h-[500px]"
                    title="Visualização da Nota Fiscal"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">Nota fiscal não disponível</p>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="boleto" className="h-full m-0 p-0">
                {boletoPdfUrl ? (
                  <iframe
                    key={boletoIframeKey}
                    id="boleto-iframe"
                    src={boletoPdfUrl}
                    className="w-full h-full min-h-[500px]"
                    title="Visualização do Boleto"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <CreditCard className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">Boleto não disponível</p>
                    </div>
                  </div>
                )}
              </TabsContent>
            </div>
          </Tabs>
        </div>

        <DialogFooter className="p-6 border-t bg-gray-50 flex flex-col sm:flex-row gap-3">
          <ShareButtons notaId={notaId} boletoUrl={boletoPdfUrl} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
