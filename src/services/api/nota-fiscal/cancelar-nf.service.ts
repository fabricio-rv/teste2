import type { HttpClient } from "@/interface/HttpClient";

type GenerateNFResponse = {
    ok: boolean;
    status: number;
};

export interface ICancelarNFService {
    exec: (numeroNota: number) => Promise<GenerateNFResponse>;
};

export class CancelarNFService implements ICancelarNFService {
    private httpClient: HttpClient;

    constructor(httpClient: HttpClient) {
        this.httpClient = httpClient;
    }

    async exec(numeroNota: number): Promise<GenerateNFResponse> {
        console.log("numeroNota", numeroNota)
        const headers: Record<string, string> = {
            "Content-Type": "application/json",
        };
        const token = localStorage.getItem("token");

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await this.httpClient.request<GenerateNFResponse>({
            url: "/notas/cancelar_nota",
            method: "post",
            headers: headers,
            data: {
               numeroNota: String(numeroNota),
               motivoCancelamento: "0001"
            },
        });

        console.log(response)
        if (!response.sucesso) {
            throw new Error("Falha ao cancelar nota fiscal");
        }

        return response.data;
    }
}