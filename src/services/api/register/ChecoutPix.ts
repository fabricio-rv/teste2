import type { HttpClient } from "@/interface/HttpClient";

export type CheckoutPixDTO = {
  priceStripeId: string;
  costumerStripeId: string;
  planoId: number;
  priceId: number;
};

export interface ICheckoutPixService {
  exec: (data: CheckoutPixDTO) => Promise<CheckoutPixResponse>;
}

interface CheckoutPixResponse {
  sucesso: boolean;
  clientSecret?: string;
  mensagem?: string;
  error?: string;
}

export class CheckoutPixService implements ICheckoutPixService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: CheckoutPixDTO) {
    try {
      const response = await this.httpClient.request<CheckoutPixResponse>({
        method: "post",
        url: "/stripe/checkout-pix",
        data,
      });

      return response;
    } catch (error) {
      console.error("❌ Erro no CheckoutPixService:", error);
      throw error;
    }
  }
}
