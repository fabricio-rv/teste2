import type { HttpClient } from "@/interface/HttpClient";

export interface CheckPixResponse {
  sucesso: boolean;
  message?: string;
  pagamentoConfirmado: boolean;
  cobranca: {
    id: number;
    correlationID: string;
    transactionID: string;
    valor: number;
    status: string;
    createdAt: Date;
    paidAt: null;
    descricaoItens: string;
  };
}

export interface ICheckPixService {
  exec: (id: string) => Promise<CheckPixResponse>;
}

export class CheckPixService implements ICheckPixService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(id: string): Promise<CheckPixResponse> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await this.httpClient.request<CheckPixResponse>({
        url: `/sistemaDePagamento/pagamentos/pix/validar/${id}`,
        method: "get",
        headers: headers,
      });

      if (!response.sucesso) {
        throw new Error("Falha ao confirmar pagamento");
      }

      return response.data;
    } catch (error) {
      console.error("❌ Falha ao confirmar pagamento:", error);
      throw error;
    }
  }
}
