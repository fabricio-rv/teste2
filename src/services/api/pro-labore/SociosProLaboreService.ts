import type { SociosProLaboreDTO } from "@/DTO/pro-labore/socios";
import { httpClientInstance } from "@/services/httpClientInstance";

export interface ISociosProLaboreService {
  exec: () => Promise<SociosProLaboreDTO>;
}

export class SociosProLaboreService implements ISociosProLaboreService {
  private httpClient = httpClientInstance;

  async exec(): Promise<SociosProLaboreDTO> {
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await this.httpClient.request<SociosProLaboreDTO>({
        url: "/prolabore/listar-admissoes",
        method: "get",
        headers: headers,
      });

      if (response.sucesso === false) {
        throw new Error("Falha ao buscar dados dos socios");
      }

      return response.data;
    } catch (error: unknown) {
      console.error("❌ Erro ao buscar empresa:", error);
      if (error instanceof Error) {
        throw new Error(error.message || "Não foi possível carregar informações dos socios");
      }
      throw new Error("Não foi possível carregar informações dos socios");
    }
  }
}
