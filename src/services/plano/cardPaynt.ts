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
    exec: () => Promise<Card>;
}

export class CardPaynt implements IGetPlanosService {
    private httpClient: HttpClient;

    constructor(httpClient: HttpClient) {
        this.httpClient = httpClient;
    }

    async exec(): Promise<Card> {
        const response = await this.httpClient.request<CardResponse>({
            url: "/stripe/buscar-customer-metodo-pagamento",
            method: "get",
        });

        if (!response.sucesso) {
            throw new Error(response.mensagem || "Falha ao buscar o customer");
        }

        return (response as any).data as Card;
    }
}