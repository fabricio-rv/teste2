import type { HttpClient } from "@/interface/HttpClient";

export interface UpdateCustomerPFRequestBody {
  id: number;
  email: string;
  telefone: string;
  [key: string]: unknown;
}

export interface IUpdateCustomerPFService {
  exec: (data: UpdateCustomerPFRequestBody) => Promise<void>;
}

export class UpdateCustomerPFService implements IUpdateCustomerPFService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: UpdateCustomerPFRequestBody): Promise<void> {
    const headers: Record<string, string> = {};
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await this.httpClient.request<void>({
        url: "/clientes/cpf/editar",
        method: "patch",
        headers: headers,
        data: data,
      });

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao atualizar cliente PF");
      }

      return;
    } catch (error) {
      console.error("Erro na atualização dos dados do PF:", error);
      throw error;
    }
  }
}
