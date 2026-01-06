// services/api/fiscal/generate-boleto.service.ts
import { GenerateBoletoPayload, GenerateBoletoRequest, GenerateBoletoResponse } from "@/DTO/nota-fiscal/nova-nota";
import { httpClientInstance } from "@/services/httpClientInstance";

export interface IGenerateBoletoService {
    exec: (payload: GenerateBoletoPayload, token?: string) => Promise<GenerateBoletoResponse>;
}

export class GenerateBoletoService implements IGenerateBoletoService {
    private httpClient = httpClientInstance;

    async exec(payload: GenerateBoletoPayload, token?: string): Promise<GenerateBoletoResponse> {
        try {
            const headers: Record<string, string> = {
                'Content-Type': 'application/json',
            };

            if (token) {
                headers.Authorization = `Bearer ${token}`;
            }

            console.log("📤 Enviando payload para gerar boleto:", JSON.stringify(payload, null, 2));

            const requestData: GenerateBoletoRequest = {
                ...payload,
            };
            const response = await this.httpClient.request<GenerateBoletoResponse>({
                url: "/sistemaDePagamento/cliente/gerar-boleto",
                method: "post",
                headers: headers,
                data: requestData,
            });

            if (!response.sucesso) {
                throw new Error(response.mensagem || "Falha ao gerar boleto");
            }

            console.log("✅ Boleto gerado com sucesso:", response);
            return response.data;

        } catch (error: any) {
            console.error("❌ Erro ao gerar boleto:", error);
            throw new Error(
                error.response?.data?.mensagem ||
                error.message ||
                "Não foi possível gerar o boleto"
            );
        }
    }
}