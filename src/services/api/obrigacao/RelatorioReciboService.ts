import type { HttpClient } from "@/interface/HttpClient";

interface RelatorioReciboResponse {
  contratante: {
    numero: string;
    tipo: number;
  };
  autorPedidoDados: {
    numero: string;
    tipo: number;
  };
  contribuinte: {
    numero: string;
    tipo: number;
  };
  pedidoDados: {
    idSistema: string;
    idServico: string;
    versaoSistema: string;
    dados: string;
  };
  status: number;
  responseId: string;
  responseDateTime: string;
  dados: string;
  mensagens: Array<{
    codigo: string;
    texto: string;
  }>;
}

interface InnerDados {
  PDFByteArrayBase64: string;
}

export class RelatorioReciboService {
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

    try {
      const response = await this.httpClient.request<string>({
        url: `/prolabore/baixar_recibo_dctfweb/${params.mes}/${params.ano}`,
        method: "get",
        headers: headers,
        params: {
          Mes: params.mes.toString().padStart(2, "0"),
          Ano: params.ano.toString(),
        },
      });

      if (!response.sucesso) {
        throw new Error("Falha ao gerar Recibo");
      }

      let apiResponse: RelatorioReciboResponse;
      try {
        apiResponse = JSON.parse(response.data);
      } catch (parseError) {
        console.error("Erro ao fazer parse do response.data:", parseError);
        throw new Error("Formato de resposta da API inválido");
      }

      const innerDados: InnerDados = JSON.parse(apiResponse.dados);
      if (!innerDados) {
        throw new Error(apiResponse.mensagens[apiResponse.mensagens.length - 2].texto);
      }

      const base64 = innerDados.PDFByteArrayBase64;

      if (!base64) {
        throw new Error("Base64 do PDF não encontrado na resposta");
      }

      const binaryString = window.atob(base64);
      const bytes = new Uint8Array(binaryString.length);

      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const blob = new Blob([bytes], { type: "application/pdf" });

      const blobUrl = URL.createObjectURL(blob);

      const timestamp = Date.now();
      const finalUrl = `${blobUrl}#${timestamp}`;

      return finalUrl;
    } catch (error) {
      console.error("Erro no serviço Recibo:", error);
      if (error instanceof Error) {
        throw new Error(` ${error.message}`);
      }
      throw new Error("Erro desconhecido ao gerar Recibo");
    }
  }
}
