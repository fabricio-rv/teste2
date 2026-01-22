import type { HttpClient } from "@/interface/HttpClient";

interface EstadoRegistroResponse {
  data: string;
  success: boolean;
}

export interface IEstadoRegistroService {
  exec: (valor: number) => Promise<EstadoRegistroResponse>;
}

export class EstadoRegistroService implements IEstadoRegistroService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(valor: number): Promise<EstadoRegistroResponse> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    try {
      const response = await this.httpClient.request<EstadoRegistroResponse>({
        url: `/sistemaDePagamento/pos-pagamento-reativar-conta?estadoRegistro=${valor}`,
        method: "post",
        headers: headers,
      });

      if (!response.sucesso) {
        throw new Error("Erro ao alterar estatos de registro do usuario");
      }

      return response.data;
    } catch (error) {
      console.error("❌ Erro ao alterar estatos de registro do usuario:", error);
      throw error;
    }
  }
}
