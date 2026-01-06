// components/pdf-viewer.tsx
import { Viewer, Worker } from '@react-pdf-viewer/core';
import { defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';

interface PDFViewerProps {
    blob: Blob | null;
}

export function PDFViewer({ blob }: PDFViewerProps) {
    const defaultLayoutPluginInstance = defaultLayoutPlugin();

    if (!blob) {
        return (
            <div className="flex items-center justify-center h-full min-h-[700px] bg-gray-50">
                <div className="text-center">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent mx-auto mb-4" />
                    <p className="text-gray-600">Carregando PDF...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full min-h-[700px] border rounded-lg overflow-hidden">
            <Worker workerUrl={`https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js`}>
                <Viewer
                    fileUrl={URL.createObjectURL(blob)}
                    plugins={[defaultLayoutPluginInstance]}
                    defaultScale={1.0}
                    renderError={(error) => (
                        <div className="flex flex-col items-center justify-center h-full p-8">
                            <div className="text-red-500 mb-4">❌ Erro ao carregar PDF</div>
                            <div className="text-sm text-gray-600">{error.message}</div>
                        </div>
                    )}
                    renderLoader={(percentages) => (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center">
                                <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent mx-auto mb-4" />
                                <div className="text-gray-600">
                                    Carregando... {percentages}%
                                </div>
                            </div>
                        </div>
                    )}
                />
            </Worker>
        </div>
    );
}