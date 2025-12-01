import type { HttpClient } from "@/interface/HttpClient";

export class RastreioUsuarioService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: {
    nome: string;
    email: string;
    contato: string;
    tela: string;
    dataRastreio: Date;
    cidade: string;
    estado: string;
  }) {
    try {
      const response = await this.httpClient.request({
        method: "post",
        url: "/usuarios/rastreio-usuario",
        data,
      });

      return response;
    } catch (error) {
      console.error("❌ Erro no RastreioUsuarioService:", error);
      throw error;
    }
  }
}
