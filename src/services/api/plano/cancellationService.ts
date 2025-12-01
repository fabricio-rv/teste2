import type { HttpClient } from "@/interface/HttpClient";

export interface Cliente {
  clientSecret: string;
  sucesso: boolean;
}

export class GetClientSecretService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(token?: string): Promise<Cliente> {
    const headers: Record<string, string> = {};

    // Adiciona o token no header se estiver disponível
    if (token) {
      headers.Authorization = `Bearer ${token}`;
      // Ou, dependendo do que seu backend espera:
      // headers['token'] = token;
    }

    const response = await this.httpClient.request<Cliente>({
      url: "/stripe/atualizar-cartao",
      method: "get",
      headers: headers,
    });

    if (!response.sucesso) {
      throw new Error("Erro ao obter clientSecret");
    }

    return response.data;
  }
}
