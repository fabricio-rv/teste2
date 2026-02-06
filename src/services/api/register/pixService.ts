import type { HttpClient } from "@/interface/HttpClient";

export interface PixRequest {
  cpfUsuario: string;
  nomeUsuario: string;
  clienteId: string;
  clienteTipo: string;
  nomeCliente: string;
  itens: [
    {
      quantidade: number;
      nomeProduto: string;
      valorUnitario: number;
      valorTotal: number;
    },
  ];
  contexto: "string";
  priceId: number;
  planId: number;
  customerId: string;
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

export class PixRegisterService implements IPixService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(request: PixRequest): Promise<PixResponse> {
    try {
      const response = await this.httpClient.request<PixResponse>({
        url: "/sistemaDePagamento/public/pagamentos/pix/criar-cobranca",
        method: "post",

        data: {
          cpfUsuario: request.cpfUsuario,
          nomeUsuario: request.nomeUsuario,
          clienteId: "123",
          clienteTipo: "pessoa_fisica",
          nomeCliente: request.nomeCliente,
          itens: [
            {
              quantidade: 1,
              nomeProduto: "Plano A",
              valorUnitario: request.itens[0].valorUnitario,
              valorTotal: request.itens[0].valorUnitario,
            },
          ],
          contexto: "CADASTRO",
          priceId: request.priceId,
          planId: request.planId,
          customerId: request.customerId,
        },
      });

      if (!response.sucesso) {
        throw new Error("Falha ao gerar PIX ");
      }

      return response.data;
    } catch (error) {
      console.error("❌ Falha ao gerar PIX:", error);
      throw error;
    }
  }
}
