import type { HttpClient } from "@/interface/HttpClient";

export interface PixRequest {
  valor: number;
  planId?: string; 
  tipoPagamento?: "plano" | "conveniencia" | "outro";
  clienteId?: string;
  clienteNome?: string;
}

export interface PixResponse {
  sucesso: boolean;
  message?: string;
  qrCodeImageUrl: string;
  pixCopiaECola: string;
  transactionId: string;
  correlationId: string;
  status: string;
  valor: number;
}

export interface IPixService {
  exec: (request: PixRequest) => Promise<PixResponse>;
}

export class PixService implements IPixService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(request: PixRequest): Promise<PixResponse> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await this.httpClient.request<PixResponse>({
        url: "/sistemaDePagamento/pagamentos/pix/criar-cobranca",
        method: "post",
        headers: headers,
        data: {
          clienteId: "123",
          clienteTipo: "pessoa_fisica",
          nomeCliente: "João Silva",
          itens: [
            {
              quantidade: 1,
              nomeProduto: "Plano A",
              valorUnitario: request.valor,
              valorTotal: request.valor,
            },
          ],
        },
      });

      if (!response.sucesso) {
        throw new Error("Falha ao gerar PIX");
      }

      console.log("resposta do pix", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Falha ao gerar PIX:", error);
      throw error;
    }
  }
}
