import type { HttpClient } from "@/interface/HttpClient";

export interface ISendNFByWhatsAppService {
    exec: (id: number) => Promise<string>;
}

export interface SendNFWhatsAppResponse {
    link: string;
    // Adicione outras propriedades se a resposta tiver mais dados
}

export class SendNFByWhatsAppService implements ISendNFByWhatsAppService {
    private httpClient: HttpClient;

    constructor(httpClient: HttpClient) {
        this.httpClient = httpClient;
    }

    async exec(id: number): Promise<string> {
        try {
            const response = await this.httpClient.request<SendNFWhatsAppResponse>({
                method: "post",
                url: `/notas/notificar/whatsapp/${id}`,
            });

            if (!response.sucesso || !response.data) {
                const message = "Falha ao autenticar";
                throw new Error(message);
            }
            
            return response.data.link;

        } catch (error) {
            console.error("❌ Falha pegar link da NF:", error);
            throw error;
        }
    }
}