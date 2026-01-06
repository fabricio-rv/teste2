import type { AtividadeEmpresaDTO } from "@/DTO/nota-fiscal/atividades";
import type { HttpClient } from "@/interface/HttpClient";

export interface AtividadesEmpresaApiResponse {
  atividades: AtividadeEmpresaDTO[];
  sucesso: boolean;
  mensagem?: string;
}

export interface IListCompanyActivitiesService {
  exec: (token?: string) => Promise<AtividadeEmpresaDTO[]>;
}

export class ListCompanyActivitiesService implements IListCompanyActivitiesService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(token?: string): Promise<AtividadeEmpresaDTO[]> {
    const headers: Record<string, string> = {};

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await this.httpClient.request<AtividadesEmpresaApiResponse>({
      url: "/empresa/listar/atividades",
      method: "get",
      headers: headers,
    });

    if (!response.sucesso) {
      throw new Error(response.mensagem || "Falha ao buscar atividades da empresa!");
    }

    return response.data.atividades;
  }
}
