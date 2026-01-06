import { GenerateNFDTO, GenerateNFResponse } from "@/DTO/nota-fiscal/nova-nota";
import { httpClientInstance } from "@/services/httpClientInstance";

export interface IGenerateNFService {
    exec: (data: GenerateNFDTO, token?: string) => Promise<GenerateNFResponse>;
}

export class GenerateNFService implements IGenerateNFService {
    private httpClient = httpClientInstance;

    async exec(data: GenerateNFDTO, token?: string): Promise<GenerateNFResponse> {
        try {
            const headers: Record<string, string> = {
                'Content-Type': 'application/json',
            };

            if (token) {
                headers.Authorization = `Bearer ${token}`;
            }

            console.log("📤 Enviando payload para emissão da nota:", JSON.stringify(data, null, 2));

            const response = await this.httpClient.request<GenerateNFResponse>({
                url: "/notas/nova_nota",
                 method: "post",
                 headers: headers,
                 data: data
               });

            if (!response.sucesso) {
                throw new Error(response.mensagem || "Falha ao emitir nota fiscal");
            }

            console.log("✅ Nota fiscal emitida com sucesso:", response.data);
            return response.data;

        } catch (error: any) {
            console.error("❌ Erro ao emitir nota fiscal:", error);
            throw new Error(
                error.response?.data?.mensagem ||
                error.message ||
                "Não foi possível emitir a nota fiscal"
            );
        }
    }
}