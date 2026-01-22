import type { HttpClient } from "@/interface/HttpClient";

export interface UpdateCustomerPJRequestBody {
  id: number;
  imagemBase64?: string;
  inscricaoMunicipal?: string;
  telefone: string;
  email: string;
  [key: string]: unknown;
}

export interface IUpdateCustomerPJService {
  exec: (data: UpdateCustomerPJRequestBody) => Promise<void>;
}

export class UpdateCustomerPJService implements IUpdateCustomerPJService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: UpdateCustomerPJRequestBody): Promise<void> {
    const headers: Record<string, string> = {};
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await this.httpClient.request<void>({
        url: "/clientes/cnpj/editar",
        method: "patch",
        headers: headers,
        data: data,
      });

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao atualizar cliente PJ");
      }

      return;
    } catch (error) {
      console.error("Erro na atualização dos dados do PJ:", error);
      throw error;
    }
  }
}
