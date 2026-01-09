import type { NotaFiscalDTO } from "@/DTO/nota-fiscal/lista-nf";
import type { HttpClient } from "@/interface/HttpClient";

export interface RequestParams {
  page: number;
  limit: number;
  search?: string;
  dataInicio: Date | null;
  dataFim: Date | null;
}

export interface HasDataParams {
  dataInicio: Date | null;
  dataFim: Date | null;
}

interface ListNFResponse {
  list: NotaFiscalDTO[];
  total: number;
  totalValidado: number;
  sucesso?: boolean;
}

export interface IListNFService {
  exec: (queryParams: RequestParams) => Promise<ListNFResponse>;
}

export class ListNFService implements IListNFService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }
  async exec({ page, limit, search, dataInicio, dataFim }: RequestParams): Promise<ListNFResponse> {
    const headers: Record<string, string> = {};
    const token = localStorage.getItem("token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    try {
      const params: Record<string, any> = {
        pagina: page,
        itensPorPagina: limit,
      };

      if (search?.trim()) {
        params.search = search;
      }

      if (dataInicio) {
        params.dataInicio = dataInicio.toISOString().split("T")[0];
      }

      if (dataFim) {
        params.dataFim = dataFim.toISOString().split("T")[0];
      }

      const response = await this.httpClient.request<ListNFResponse>({
        url: "/notas/lista_notas",
        method: "get",
        headers: headers,
        params: params,
      });


      console.log("NF", response, params)
      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao buscar a lista das Notas");
      }

      return response.data;
    } catch (error: any) {
      console.error("❌ Erro no ListNFService.exec:", error);
      throw new Error(error.response?.data?.mensagem || error.message || "Erro ao buscar Notas");
    }
  }
}
