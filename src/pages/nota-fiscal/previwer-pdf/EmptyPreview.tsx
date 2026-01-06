import { FileText } from "lucide-react";

export function EmptyPreview() {
    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center justify-between p-4 border-b bg-gray-50">
                <h2 className="text-lg font-semibold">Pré-visualização</h2>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-50">
                <FileText className="h-24 w-24 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">
                    Visualização da Nota Fiscal
                </h3>
                <p className="text-gray-500 text-center mb-6 max-w-md">
                    Preencha o formulário ao lado e clique em "Visualizar Pré-Nota" para gerar a pré-visualização da nota fiscal.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md">
                    <p className="text-sm text-blue-700">
                        <span className="font-semibold">Dica:</span> A pré-visualização mostrará como a nota ficará antes da emissão definitiva.
                    </p>
                </div>
            </div>
        </div>
    );
}