import type { HttpClient } from "@/interface/HttpClient";

export interface ValidateUserFirstAccessDTO {
  email: string;
  senhaTemporaria: string;
  novaSenha: string;
}

export interface IValidateUserFirstAccessService {
  exec: (data: ValidateUserFirstAccessDTO) => Promise<unknown>;
}

export class ValidateUserFirstAccessService implements IValidateUserFirstAccessService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: ValidateUserFirstAccessDTO) {
    try {
      const response = await this.httpClient.request({
        method: "post",
        url: "/auth/validar_usuario",
        version: "v1",
        data: data as unknown as Record<string, unknown>,
      });

      console.log("📨 Resposta HTTP:", response);
      return response;
    } catch (error) {
      console.error("❌ Erro no ValidateUserFirstAccessService:", error);
      throw error;
    }
  }
}

