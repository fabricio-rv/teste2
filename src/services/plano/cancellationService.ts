import { HttpClient } from "@/interface/HttpClient";

export interface Cliente {
  clientSecret: string;
  sucesso: boolean;
}

export class GetClientSecretService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(): Promise<Cliente> {
    const response = await this.httpClient.request<Cliente>({
      url: "/stripe/atualizar-cartao",
      method: "get",
    });

    if (!response.sucesso) {
      throw new Error("Erro ao obter clientSecret");
    }

    return response as any;
  }
}