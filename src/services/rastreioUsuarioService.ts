import { HttpClient } from "@/interface/HttpClient";

export class RastreioUsuarioService {
    private httpClient: HttpClient;

    constructor(httpClient: HttpClient) {
        this.httpClient = httpClient;
    }

    async exec(data: any) {
        console.log("🔧 RastreioUsuarioService.exec chamado com:", data);

        try {
            const response = await this.httpClient.request({
                method: "post",
                url: "/usuarios/rastreio-usuario",
                data,
            });

            console.log("📨 Resposta HTTP:", response);
            return response;
        } catch (error) {
            console.error("❌ Erro no RastreioUsuarioService:", error);
            throw error;
        }
    }
}