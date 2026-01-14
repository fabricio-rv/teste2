import type { CompanyFoundDTO } from "@/DTO/company";
import type { HttpClient } from "@/interface/HttpClient";

export interface ISearchCompanyService {
  exec: (cnpj: string) => Promise<CompanyFoundDTO>;
}

export class SearchCompanyService implements ISearchCompanyService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(cnpj: string): Promise<CompanyFoundDTO> {
    const headers: Record<string, string> = {};
    const token = localStorage.getItem("token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await this.httpClient.request<CompanyFoundDTO>({
      url: `/Buscas/cnpj`,
      method: "get",
      headers: headers,
      params: { cnpj },
    });

    if (!response.sucesso) {
      throw new Error(response.mensagem || "Erro ao buscar dados da empresa");
    }

    return response.data;
  }
}
