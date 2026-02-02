import type { HttpClient } from "@/interface/HttpClient";

interface RelatorioLiquidoCalculoResponse {
  base64: string;
  fileName: string;
  contentType: string;
  sucesso: boolean;
}

export class RelatorioLiquidoCalculoService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(params: { mes: number; ano: number }): Promise<string> {
    const headers: Record<string, string> = {};

    const token = localStorage.getItem("token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await this.httpClient.request<RelatorioLiquidoCalculoResponse>({
      url: `/prolabore/baixar_relatorio_liquido/${params.mes}/${params.ano}`,
      method: "get",
      headers: headers,
      params: {
        Mes: params.mes.toString().padStart(2, "0"),
        Ano: params.ano.toString(),
      },
    });

    if (!response.sucesso) {
      throw new Error("Falha ao gerar relatório liquido");
    }

    const { base64 } = response.data;

    if (!base64) {
      throw new Error("Propriedade base64 não encontrada na resposta");
    }

    const contentType = response.data.contentType || "application/pdf";

    const binaryString = window.atob(base64);
    const bytes = new Uint8Array(binaryString.length);

    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const blob = new Blob([bytes], { type: contentType });

    const blobUrl = URL.createObjectURL(blob);

    return blobUrl;
  }
}
