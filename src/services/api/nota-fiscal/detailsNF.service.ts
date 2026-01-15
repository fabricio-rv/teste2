import type { DetailsNFDTO } from "@/DTO/nota-fiscal/lista-nf";
import type { HttpClient } from "@/interface/HttpClient";

export interface IDetailsNFService {
  exec: (id: number) => Promise<DetailsNFDTO>;
}

export class DetailsNFService implements IDetailsNFService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(id: number): Promise<DetailsNFDTO> {
    const headers: Record<string, string> = {};
    const token = localStorage.getItem("token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await this.httpClient.request<DetailsNFDTO>({
      url: `/notas/lista_detalhe_nota/${id}`,
      method: "get",
      headers: headers,
    });

    if (!response.sucesso) {
      throw new Error(response.mensagem || "Falha ao buscar detalhes da nota fiscal!");
    }

    return response.data;
  }
}
