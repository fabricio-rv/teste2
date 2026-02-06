import type { IdEmpresaAgendadorServiceDTO } from "@/DTO/pro-labore/documentos";
import { httpClientInstance } from "@/services/httpClientInstance";

export interface IIdEmpresaAgendadorService {
  exec: () => Promise<IdEmpresaAgendadorServiceDTO>;
}

export class IdEmpresaAgendadorService implements IIdEmpresaAgendadorService {
  private httpClient = httpClientInstance;

  async exec(): Promise<IdEmpresaAgendadorServiceDTO> {
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await this.httpClient.request<IdEmpresaAgendadorServiceDTO>({
        url: "/empresa/buscar-empresa",
        method: "get",
        headers: headers,
      });

      if (response.sucesso === false) {
        throw new Error("Falha ao buscar dados");
      }
      return response.data;
    } catch (error: unknown) {
      console.error("❌ Erro ao buscar dados:", error);
      if (error instanceof Error) {
        throw new Error(error.message || "Não foi possível carregar as informações");
      }
      throw new Error("Não foi possível carregar as informações");
    }
  }
}
