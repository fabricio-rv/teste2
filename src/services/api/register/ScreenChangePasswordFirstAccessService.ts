import type { HttpClient } from "@/interface/HttpClient";

export interface ChangePasswordDTO {
  senha: string;
  senhaAtual: string;
}

export interface IScreenChangePasswordFirstAccessService {
  exec: (data: ChangePasswordDTO) => Promise<unknown>;
}

export class ScreenChangePasswordFirstAccessService
  implements IScreenChangePasswordFirstAccessService
{
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: ChangePasswordDTO) {
    // console.log("🔧 ScreenChangePasswordFirstAccessService.exec chamado com:", data);

    try {
      const response = await this.httpClient.request({
        method: "post",
        url: "/auth/alterar/senha",
        version: "v1",
        data: data as unknown as Record<string, unknown>,
      });

      console.log("📨 Resposta HTTP:", response);
      return response;
    } catch (error) {
      console.error("❌ Erro no ScreenChangePasswordFirstAccessService:", error);
      throw error;
    }
  }
}
