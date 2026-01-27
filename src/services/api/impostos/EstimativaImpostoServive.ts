import type { HttpClient } from "@/interface/HttpClient";

export interface EstimativaImpostoServiveResponse {
  ano: number;
    impostoAproximado: number;
    mes: number;
    receita12Meses: number;
    receitaMensal: number;
}

export class EstimativaImpostoServive {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

    async exec(mes: number, ano: number): Promise<EstimativaImpostoServiveResponse> {
    const headers: Record<string, string> = {};

    const token = localStorage.getItem("token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

      const response = await this.httpClient.request<EstimativaImpostoServiveResponse>({
          url: `/impostos/calculo-imposto-das/${mes}/${ano}`,
      method: "get",
      headers: headers,
    });

    if (!response.sucesso) {
      throw new Error("Falha ao gerar calculo do impostos DAS");
    }


    return response.data;
  }
}
