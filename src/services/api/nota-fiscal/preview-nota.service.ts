
// import type { HttpClient } from "@/interface/HttpClient";
// import { NewNF } from "@/DTO/nota-fiscal/preview-nota";

// export class GenerateNFPreviewService {
//     constructor(private httpClient: HttpClient) { }

//     async exec(params: NewNF, token?: string): Promise<string> {
//         const headers: Record<string, string> = {};

//         if (token) {
//             headers.Authorization = `Bearer ${token}`;
//         }

//         const queryParams = new URLSearchParams({
//             naturezaOperacao: params.naturezaOperacao,
//             codigoMunicipio: params.codigoMunicipio,
//             codigoTributacaoMunicipio: params.codigoTributacaoMunicipio,
//             clientId: params.clientId.toString(),
//             descricao: params.descricao,
//             valorTotal: params.valorTotal.toString(),
//             recolherImposto: String(params.recolherImposto),
//         });

//         if (params.tipoServico) {
//             queryParams.append("tipoServico", params.tipoServico);
//         }

//         if (params.aliqota !== undefined) {
//             queryParams.append("aliqota", params.aliqota.toString());
//         }

//         if (params.tipoServicoSP) {
//             queryParams.append("tipoServicoSP", params.tipoServicoSP);
//         }

//         const response = await this.httpClient.request<string>({
//             url: `/notas/preview?${queryParams.toString()}`,
//             method: "get",
//             headers,
//         });

//         console.log(response)

//         if (!response.sucesso) {
//             throw new Error(response.mensagem || "Erro ao gerar pré-nota");
//         }

//         return response.data;
//     }
// }


// services/api/nota-fiscal/preview-nota.service.ts
import type { HttpClient } from "@/interface/HttpClient";
import { NewNF } from "@/DTO/nota-fiscal/preview-nota";

export class GenerateNFPreviewService {
    constructor(private httpClient: HttpClient) { }

    async exec(params: NewNF, token?: string): Promise<Blob> {
        const headers: Record<string, string> = {};

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const queryParams = new URLSearchParams({
            naturezaOperacao: params.naturezaOperacao,
            codigoMunicipio: params.codigoMunicipio,
            codigoTributacaoMunicipio: params.codigoTributacaoMunicipio,
            clientId: params.clientId.toString(),
            descricao: params.descricao,
            valorTotal: params.valorTotal.toString(),
            recolherImposto: String(params.recolherImposto),
        });

        if (params.tipoServico) {
            queryParams.append("tipoServico", params.tipoServico);
        }

        if (params.aliqota !== undefined) {
            queryParams.append("aliqota", params.aliqota.toString());
        }

        if (params.tipoServicoSP) {
            queryParams.append("tipoServicoSP", params.tipoServicoSP);
        }

        console.log("🔧 [SERVICE] Fazendo requisição para preview...");

        // IMPORTANTE: Mudar o tipo de retorno para string, não Blob
        const response = await this.httpClient.request<string>({
            url: `/notas/preview?${queryParams.toString()}`,
            method: "get",
            headers,
        });

        console.log("🔧 [SERVICE] Resposta recebida:", {
            sucesso: response.sucesso,
            status: response.status,
            data: response.data
        });

        if (!response.sucesso) {
            throw new Error(response.mensagem || "Erro ao gerar pré-nota");
        }

        // O backend retorna uma string que começa com "%PDF-1.4"
        if (!response.data || typeof response.data !== 'string') {
            throw new Error("Dados do PDF não recebidos corretamente");
        }

        // Verificar se é realmente um PDF
        if (!response.data.startsWith('%PDF-')) {
            console.error("❌ Conteúdo recebido não é PDF:", response.data.substring(0, 200));

            // Pode ser uma mensagem de erro em JSON
            try {
                const json = JSON.parse(response.data);
                if (json.mensagem) {
                    throw new Error(json.mensagem);
                }
            } catch {
                // Não é JSON, continuar com erro genérico
            }

            throw new Error("Resposta não é um PDF válido");
        }

        console.log("✅ PDF string recebida, tamanho:", response.data.length, "caracteres");

        // Converter a string em Blob
        try {
            // Método 1: Usando base64 (se o PDF estiver em base64)
            if (response.data.includes('base64,')) {
                // Se for data URL com base64
                const base64Data = response.data.split('base64,')[1];
                const byteCharacters = atob(base64Data);
                const byteNumbers = new Array(byteCharacters.length);

                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }

                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: 'application/pdf' });
                return blob;
            } else {
                // Método 2: PDF como string direta (provavelmente seu caso)
                // Converter string para ArrayBuffer
                const encoder = new TextEncoder();
                const dataArray = encoder.encode(response.data);
                const blob = new Blob([dataArray], { type: 'application/pdf' });

                console.log("✅ Blob criado, tamanho:", blob.size, "bytes");
                return blob;
            }
        } catch (error) {
            console.error("❌ Erro ao criar blob:", error);
            throw new Error("Falha ao processar o PDF recebido");
        }
    }
}