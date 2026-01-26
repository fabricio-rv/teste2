import type { HttpClient } from "@/interface/HttpClient";

export interface PixResponse {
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

export interface IPixService {
  exec: (transactionId: string) => Promise<PixResponse>;
}

export class ChecarPagamentoPixService implements IPixService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(transactionId: string): Promise<PixResponse> {
    try {
      const response = await this.httpClient.request<PixResponse>({
        url: `/sistemaDePagamento/public/pagamentos/pix/validar/${transactionId}`,
        method: "get",
      });

      if (!response.sucesso) {
        throw new Error("Falha verificar pagamento via pix PIX ");
      }

      return response.data;
    } catch (error) {
      console.error("❌ Falha verificar pagamento via pix PIX:", error);
      throw error;
    }
  }
}
