import type { ListCustomerDTO } from "@/DTO/clientes/lista";
import type { HttpClient } from "@/interface/HttpClient";

export interface IListCustomersService {
  exec: (params: ListCustomersParams) => Promise<ListCustomerDTO>;
}

export interface ListCustomersParams {
  page?: number;
  limit?: number;
  search?: string;
}

export class ListCustomersService implements IListCustomersService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(params: ListCustomersParams = {}): Promise<ListCustomerDTO> {
    const headers: Record<string, string> = {};
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const defaultParams = {
      page: 1,
      limit: 100000,
      search: "",
    };

    const requestParams = { ...defaultParams, ...params };

    try {
      const response = await this.httpClient.request<ListCustomerDTO>({
        url: "/clientes/listar",
        method: "get",
        headers: headers,
        params: {
          pagina: requestParams.page,
          itensPorPagina: requestParams.limit,
          search: requestParams.search,
        },
      });

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao carregar clientes");
      }

      return response.data;
    } catch (error) {
      console.error("Erro no ListCustomersService:", error);
      throw error;
    }
  }
}
