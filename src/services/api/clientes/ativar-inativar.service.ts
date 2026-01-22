import type { HttpClient } from "@/interface/HttpClient";

export interface IUpdateCustomerStatusService {
  exec: (id: number, isActive: boolean) => Promise<void>;
}

export class UpdateCustomerStatusService implements IUpdateCustomerStatusService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(id: number, isActive: boolean): Promise<void> {
    const headers: Record<string, string> = {};
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await this.httpClient.request<null>({
        url: "/clientes/status",
        method: "patch",
        headers: headers,
        data: {
          id,
          isActive,
        },
      });

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao atualizar status do cliente");
      }

      return;
    } catch (error) {
      console.error("Erro no UpdateCustomerStatusService:", error);
      throw error;
    }
  }
}
