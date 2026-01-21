import type { HttpClient } from "@/interface/HttpClient";

interface ReativarAssinaturaResponse {
  data: string;
  success: boolean;
}

export type CheckoutCardDTO = {
  priceStripeId: string;
  costumerStripeId: string;
  planoId: number;
  priceId: number;
  paymentMethod: string;
  setup_future_usage: string;
};

export interface IReativarAssinaturaService {
  exec: (data: CheckoutCardDTO) => Promise<ReativarAssinaturaResponse>;
}

export class ReativarAssinaturaService implements IReativarAssinaturaService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: CheckoutCardDTO): Promise<ReativarAssinaturaResponse> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    try {
      const response = await this.httpClient.request<ReativarAssinaturaResponse>({
        url: "/sistemaDePagamento/reativar-assinatura",
        method: "post",
        headers: headers,
        data,
      });

      if (!response.sucesso) {
        throw new Error("Falha ao atualizar plano");
      }

      return response.data;
    } catch (error) {
      console.error("❌ Erro ao alterar plano:", error);
      throw error;
    }
  }
}
