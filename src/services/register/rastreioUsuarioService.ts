import { HttpClient } from "@/interface/HttpClient";

export class RastreioUsuarioService {
    private httpClient: HttpClient;

    constructor(httpClient: HttpClient) {
        this.httpClient = httpClient;
    }

    async exec(data: any) {

        try {
            const response = await this.httpClient.request({
                method: "post",
                url: "/usuarios/rastreio-usuario",
                data,
            });

            return response;
        } catch (error) {
            console.error("❌ Erro no RastreioUsuarioService:", error);
            throw error;
        }
    }
}