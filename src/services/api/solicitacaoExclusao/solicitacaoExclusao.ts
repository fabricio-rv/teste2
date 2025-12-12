import type { HttpClient } from "@/interface/HttpClient";

export class ExclusaoContaService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(motivo: string, token: string | undefined) {
    const response = await this.httpClient.request({
      url: `/auth/solicitacao-exclusao`,
      method: "post",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      data: {
        motivo: motivo,
      },
    });

    if (!response.sucesso) {
      throw new Error("Erro ao solicitar exclusão dos dados do usuario");
    }

    return response;
  }
}
