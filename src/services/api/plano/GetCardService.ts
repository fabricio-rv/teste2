import type { HttpClient } from "@/interface/HttpClient";

export interface Card {
  dataCriação: Date | string;
  type: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
}

interface CardResponseItem {
  dataCriação: Date | string;
  type: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
}

interface CardResponseData {
  [key: string]: CardResponseItem | boolean;
  sucesso: boolean;
}

export class GetCardService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(): Promise<Card[]> {
    const headers: Record<string, string> = {};

    const token = localStorage.getItem("token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await this.httpClient.request<CardResponseData>({
      url: "/stripe/buscar-customer-metodo-pagamento",
      method: "get",
      headers: headers,
    });

    if (!response.sucesso) {
      throw new Error("Erro ao obter cartões de pagamento");
    }

    const cards: Card[] = [];

    Object.keys(response.data).forEach((key) => {
      const item = response.data[key];

      if (key !== "sucesso" && item && typeof item === "object" && "brand" in item) {
        const cardData = item as CardResponseItem;

        cards.push({
          dataCriação: cardData.dataCriação,
          type: cardData.type,
          brand: cardData.brand,
          last4: cardData.last4,
          expMonth: cardData.expMonth,
          expYear: cardData.expYear,
        });
      }
    });

    return cards;
  }
}
