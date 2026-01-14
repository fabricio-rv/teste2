
import type { NewNF } from "@/DTO/nota-fiscal/preview-nota";
import type { HttpClient } from "@/interface/HttpClient";

interface PreviewNFResponse {
  sucesso: boolean;
  mensagem?: string;
  data?: {
    fileName: string;
    contentType: string;
    base64: string;
  };
}

export class GenerateNFPreviewService {
  constructor(private httpClient: HttpClient) {}

  async exec(
    params: NewNF,
    token?: string,
  ): Promise<{
    dataUrl: string;
    fileName: string;
    contentType: string;
  }> {
    const headers: Record<string, string> = {};

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const queryData: Record<string, string> = {
      naturezaOperacao: params.naturezaOperacao.toString(),
      codigoMunicipio: params.codigoMunicipio,
      codigoTributacaoMunicipio: params.codigoTributacaoMunicipio,
      clientId: params.clientId.toString(),
      descricao: params.descricao,
      valorTotal: params.valorTotal.toString(),
      recolherImposto: params.recolherImposto.toString(),
    };

    if (params.tipoServico) {
      queryData.tipoServico = params.tipoServico;
    }

    if (params.aliqota !== undefined) {
      queryData.aliqota = params.aliqota.toString();
    }

    if (params.tipoServicoSP) {
      queryData.tipoServicoSP = params.tipoServicoSP;
    }

    const queryParams = new URLSearchParams(queryData);

    const response = await this.httpClient.request<PreviewNFResponse>({
      url: `/notas/preview_base64?${queryParams.toString()}`,
      method: "get",
      headers,
    });

    if (!response.sucesso) {
      throw new Error(response.mensagem || "Erro ao gerar pré-nota");
    }

    if (!response.data.data?.base64) {
      throw new Error("Dados do PDF não recebidos corretamente");
    }

    try {
      const dataUrl = `data:${response.data.data?.contentType || "application/pdf"};base64,${response.data.data?.base64}`;

      console.log("✅ PDF gerado com sucesso:", {
        fileName: response.data.data?.fileName,
        contentType: response.data.data?.contentType,
        base64Length: response.data.data?.base64.length,
      });

      return {
        dataUrl,
        fileName: response.data.data?.fileName || "Nota_Preview.pdf",
        contentType: response.data.data?.contentType || "application/pdf",
      };
    } catch (error) {
      console.error("❌ Erro ao criar data URL:", error);
      throw new Error("Falha ao processar o PDF recebido");
    }
  }
}
