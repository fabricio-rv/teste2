import type { HttpClient } from "@/interface/HttpClient";

export interface ClientePFDetails {
  clienteFisico: {
    bairro?: string;
    cep?: string;
    cpf: string;
    id: number;
    logradouro?: string;
    municipio?: string;
    nome: string;
    numero?: string;
    uf?: string;
  };
  customerStripe: string;
  dataCadastro: string;
  email: string;
  id: number;
  status: boolean;
  telefone: string;
  tipoCliente: number;
  usuarioId: number;
}

export interface ApiResponse<T> {
  sucesso: boolean;
  mensagem?: string;
  data: T;
}

export interface ClientePFResponse {
  data: ClientePFDetails;
}

export interface ICustomerDetailsPFService {
  exec: (id: number) => Promise<ClientePFDetails>;
}

export class CustomerDetailsPFService implements ICustomerDetailsPFService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(id: number): Promise<ClientePFDetails> {
    const headers: Record<string, string> = {};
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await this.httpClient.request<ClientePFResponse>({
        url: `/clientes/buscar/${id}`,
        method: "get",
        headers: headers,
      });

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao carregar detalhes do cliente");
      }

      return response.data.data;
    } catch (error) {
      console.error("Erro no CustomerDetailsPFService:", error);
      throw error;
    }
  }
}
