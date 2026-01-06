import type { AtividadeSPDTO } from "@/DTO/nota-fiscal/atividades";
import type { HttpClient } from "@/interface/HttpClient";

export interface AtividadesSPApiResponse {
  dados: AtividadeSPDTO[];
  sucesso: boolean;
  mensagem?: string;
}

export interface IListaAtividadesSpService {
  exec: (token?: string) => Promise<AtividadeSPDTO[]>;
}

export class ListaAtividadesSpService implements IListaAtividadesSpService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(token?: string): Promise<AtividadeSPDTO[]> {
    const headers: Record<string, string> = {};

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await this.httpClient.request<AtividadesSPApiResponse>({
      url: "/Buscas/atividadesSP",
      method: "get",
      headers: headers,
      params: {
        page: 1,
        limit: 100000,
      },
    });

    if (!response.sucesso) {
      throw new Error(response.mensagem || "Falha ao buscar atividades de São Paulo!");
    }

    return response.data.dados;
  }
}
