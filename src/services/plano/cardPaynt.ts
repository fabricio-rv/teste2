import { HttpClient } from "@/interface/HttpClient";

export interface Card {
    dataCriação: Date;
    type: string;
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
}

interface CardResponse {
    [key: string]: Card | boolean;
    sucesso: boolean;
}

export interface IGetPlanosService {
    exec: (token?: string) => Promise<Card>;
}

export class CardPaynt implements IGetPlanosService {
    private httpClient: HttpClient;

    constructor(httpClient: HttpClient) {
        this.httpClient = httpClient;
    }

    async exec(token?: string): Promise<Card> {
        const headers: Record<string, string> = {};

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await this.httpClient.request<CardResponse>({
            url: "/stripe/buscar-customer-metodo-pagamento",
            method: "get",
            headers: headers
        });

        if (!response.sucesso) {
            throw new Error((response as any).mensagem || "Falha ao buscar o customer");
        }
        console.log(response.data)
        return (response as any).data as Card;
    }
}