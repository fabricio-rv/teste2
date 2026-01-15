import type { HttpClient } from "@/interface/HttpClient";

interface AlterarPlanoResponse {
  data: string;
  success: boolean;
}

export interface IAlterarPlanoService {
  exec: (assinaturaId: number, planoId: string) => Promise<AlterarPlanoResponse>;
}

export class AlterarPlanoService implements IAlterarPlanoService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(assinaturaId: number, planoId: string): Promise<AlterarPlanoResponse> {
    console.log("assinaturaId", assinaturaId, "planoId", planoId);
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    try {
      const response = await this.httpClient.request<AlterarPlanoResponse>({
        url: "/sistemaDePagamento/atualizar-assinatura",
        method: "post",
        headers: headers,
        data: {
          assinaturaId,
          planoId: Number(planoId),
        },
      });

      if (!response.sucesso) {
        throw new Error("Falha ao atualizar plano");
      }

      return response.data;
    } catch (error) {
      console.error("❌ Erro ao alterar plano:", error);
      throw error;
    }
  }
}
