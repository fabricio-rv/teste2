import type { HttpClient } from "@/interface/HttpClient";

export interface ListaPagamentoResponse {
  id: string;
  customerId: string;
  customerEmail: string;
  status: string;
  isOpen: boolean;
  createdAt: Date;
  paidAt: string;
  number: string;
  amountDue: number;
  amountPaid: number;
  currency: string;
  hostedInvoiceUrl: string;
  invoicePdfUrl: string;
}

export class GetListaPagamentoService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(): Promise<ListaPagamentoResponse> {
    const headers: Record<string, string> = {};

    const token = localStorage.getItem("token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await this.httpClient.request<ListaPagamentoResponse>({
      url: "/sistemaDePagamento/lista-pagamentos-usuario",
      method: "get",
      headers: headers,
    });

    if (!response.sucesso) {
      throw new Error("Erro ao obter lista de pagamentos feitos");
    }

    console.log("respota", response.data);
    return response.data;
  }
}
