
export function createPDFUrl(blob: Blob): string {
    return window.URL.createObjectURL(blob);
};

export function revokePDFUrl(url: string | null): void {
    if (url && url.startsWith('blob:')) {
        window.URL.revokeObjectURL(url);
    }
};

export function downloadPDF(blob: Blob, filename: string = `pre-nota-${Date.now()}.pdf`): void {
    const url = createPDFUrl(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    revokePDFUrl(url);
};

export function openPDFInNewTab(blob: Blob): void {
    const url = createPDFUrl(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => revokePDFUrl(url), 1000);
}; 

export async function isValidPDF(blob: Blob): Promise<boolean> {
    if (blob.type !== 'application/pdf') {
        return false;
    }

    try {
        const arrayBuffer = await blob.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer.slice(0, 5));

      return (
            uint8Array[0] === 0x25 && 
            uint8Array[1] === 0x50 && 
            uint8Array[2] === 0x44 && 
            uint8Array[3] === 0x46 && 
            uint8Array[4] === 0x2D    
        );
    } catch {
        return false;
    }
};

export function calcularValorComDesconto(valorTotal: number): number {
    return valorTotal - 3.45;
};

export function podeGerarBoleto(
    valorTotal: number,
    hasSchedule: boolean,
    temChaveStripe: boolean,
    planoCompativel: boolean
): boolean {
    return valorTotal >= 5 &&
        !hasSchedule &&
        temChaveStripe &&
        planoCompativel;
}