import type { HttpClient } from "@/interface/HttpClient";

export interface ClientePJDetails {
  clienteJuridico: {
    id: number;
    inscricaoMunicipal?: string;
    empresa: {
      bairro?: string;
      capitalSocial?: number;
      cep?: string;
      cnpj: string;
      email: string;
      fundacao?: string;
      id: number;
      municipio?: string;
      nomeFantasia?: string;
      numero?: string;
      razaoSocial: string;
      rua?: string;
      telefone: string;
      uf?: string;
    };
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

export interface ApiResponse<T = unknown> {
  sucesso: boolean;
  status: number;
  data: T;
}

export interface ClientePJApiResponse {
  data: ClientePJDetails;
}

export interface ICustomerDetailsPJService {
  exec: (id: number) => Promise<ClientePJDetails>;
}

export class CustomerDetailsPJService implements ICustomerDetailsPJService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(id: number): Promise<ClientePJDetails> {
    const headers: Record<string, string> = {};
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await this.httpClient.request<ApiResponse<ClientePJDetails>>({
        url: `/clientes/buscar/${id}`,
        method: "get",
        headers: headers,
      });

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao carregar detalhes do cliente");
      }

      return response.data.data || response.data;
    } catch (error) {
      console.error("Erro no CustomerDetailsPJService:", error);
      throw error;
    }
  }
}
