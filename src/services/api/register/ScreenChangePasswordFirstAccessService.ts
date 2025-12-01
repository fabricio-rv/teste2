import type { HttpClient } from "@/interface/HttpClient";

export interface NewPassordDTO {
  email: string;
  senhaTemporaria: string;
  novaSenha: string;
}

export interface IScreenChangePasswordFirstAccessService {
  exec: (data: NewPassordDTO) => Promise<unknown>;
}

export class ScreenChangePasswordFirstAccessService
  implements IScreenChangePasswordFirstAccessService
{
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: NewPassordDTO) {
    // console.log("🔧 ScreenChangePasswordFirstAccessService.exec chamado com:", data);

    try {
      const response = await this.httpClient.request({
        method: "post",
        url: "/auth/validar_usuario",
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
