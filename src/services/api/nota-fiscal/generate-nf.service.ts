// services/api/nota-fiscal/generate-nf.service.ts
import type { GenerateNFDTO } from "@/DTO/nota-fiscal/nova-nota";
import type { HttpClient } from "@/interface/HttpClient";

export class GenerateNFService {
  constructor(private httpClient: HttpClient) {}

  async exec(payload: GenerateNFDTO): Promise<{ notaId: number }> {
    const token = localStorage.getItem("token");
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await this.httpClient.request<{ notaId: number }>({
      url: "/notas/nova_nota",
      method: "post",
      headers,
      data: payload,
    });

    if (!response.sucesso) {
      throw new Error(response.mensagem || "Erro ao gerar nota fiscal");
    }

    return response.data;
  }
}
