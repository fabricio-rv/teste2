import type { HttpClient } from "@/interface/HttpClient";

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
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await this.httpClient.request<CardResponse>({
      url: "/stripe/buscar-customer-metodo-pagamento",
      method: "get",
      headers: headers,
    });

    if (!response.sucesso) {
      throw new Error((response as { mensagem?: string }).mensagem || "Falha ao buscar o customer");
    }

    const data = response.data;
    console.log(data);

    const card = Object.values(data).find(
      (value): value is Card =>
        typeof value === "object" && value !== null && "brand" in value && "last4" in value,
    );

    if (!card) {
      throw new Error("Método de pagamento não encontrado na resposta.");
    }

    return card;
  }
}
