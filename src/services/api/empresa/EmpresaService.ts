import type { HttpClient } from "@/interface/HttpClient";
import type {
  AtividadesResponse,
  DocumentoEmpresa,
  EmpresaCadastroPayload,
  EmpresaCadastroResponse,
} from "@/types/empresa";

export class EmpresaService {
  constructor(
    private readonly httpClient: HttpClient,
    private readonly token?: string,
  ) {}

  private get authHeaders(): Record<string, string> | undefined {
    return this.token ? { Authorization: `Bearer ${this.token}` } : undefined;
  }

  async cadastrarEmpresa(data: EmpresaCadastroPayload) {
    return this.httpClient.request<EmpresaCadastroResponse>({
      method: "post",
      version: "",
      url: "/v1/empresa/cadastrar_empresa",
      data: data as unknown as Record<string, unknown>,
      headers: {
        Accept: "application/json",
        ...this.authHeaders,
      },
    });
  }

  async buscarAtividades(params: { page?: number; limit?: number; cnae?: string } = {}) {
    return this.httpClient.request<AtividadesResponse>({
      method: "get",
      version: "",
      url: "/v1/Buscas/atividades",
      params: params as Record<string, unknown>,
      headers: {
        Accept: "application/json",
        ...this.authHeaders,
      },
    });
  }

  async enviarDocumentos(docs: DocumentoEmpresa[]) {
    return this.httpClient.request<EmpresaCadastroResponse>({
      method: "post",
      version: "",
      url: "/v1/empresa/enviardocumentos_empresa",
      data: docs as unknown as Record<string, unknown>,
      headers: {
        Accept: "application/json",
        ...this.authHeaders,
      },
    });
  }
}
