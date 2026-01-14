import type { ListNFResponse } from "@/DTO/nota-fiscal/nova-nota";
import { httpClientInstance } from "@/services/httpClientInstance";

export interface RequestParams {
  page: number;
  limit: number;
  search?: string;
  dataInicio: Date | null;
  dataFim: Date | null;
}

export interface IListNFService {
  exec: (params: RequestParams, token?: string) => Promise<ListNFResponse>;
  hasDataInPeriod: (
    params: { dataInicio: Date; dataFim: Date },
    token?: string,
  ) => Promise<boolean>;
}

export class ListNFService implements IListNFService {
  private httpClient = httpClientInstance;

  async exec(params: RequestParams, token?: string): Promise<ListNFResponse> {
    try {
      const headers: Record<string, string> = {};

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const dataInicioStr = params.dataInicio ? params.dataInicio.toISOString() : null;
      const dataFimStr = params.dataFim ? params.dataFim.toISOString() : null;

      const response = await this.httpClient.request<ListNFResponse>({
        url: "/notas/lista_notas",
        method: "get",
        headers: headers,
        params: {
          pagina: params.page,
          itensPorPagina: params.limit,
          search: params.search,
          dataInicio: dataInicioStr,
          dataFim: dataFimStr,
        },
      });

      console.log("nf", response);

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao listar notas fiscais");
      }

      return response.data;
    } catch (error: unknown) {
      console.error("❌ Erro ao listar notas fiscais:", error);
      if (error instanceof Error) {
        throw new Error(error.message || "Não foi possível listar as notas fiscais");
      }
      throw new Error("Não foi possível listar as notas fiscais");
    }
  }

  async hasDataInPeriod(
    params: { dataInicio: Date; dataFim: Date },
    token?: string,
  ): Promise<boolean> {
    try {
      const response = await this.exec(
        {
          ...params,
          page: 1,
          limit: 1,
        },
        token,
      );

      return response.list.length > 0;
    } catch {
      return false;
    }
  }
}
