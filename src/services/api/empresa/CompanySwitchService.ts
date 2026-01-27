import type { HttpClient } from "@/interface/HttpClient";
import type { DocumentoEmpresa, EmpresaCadastroResponse } from "@/types/empresa";
import type {
  BuscaCnpjResponse,
  CertificadoPayload,
  TrocaContadorPayload,
} from "@/types/empresa-troca";

export class CompanySwitchService {
  constructor(
    private readonly httpClient: HttpClient,
    private readonly token?: string,
  ) {}

  private get authHeaders(): Record<string, string> | undefined {
    return this.token ? { Authorization: `Bearer ${this.token}` } : undefined;
  }

  buscarCnpj(cnpj: string) {
    return this.httpClient.request<BuscaCnpjResponse>({
      method: "get",
      version: "",
      url: `/v1/Buscas/cnpj`,
      params: { cnpj },
      headers: {
        Accept: "application/json",
        ...this.authHeaders,
      },
    });
  }

  cadastrarTroca(payload: TrocaContadorPayload) {
   
    const response = this.httpClient.request<EmpresaCadastroResponse>({
      method: "post",
      version: "",
      url: "/v1/empresa/cadastrar-empresa/troca-contador",
      data: payload as unknown as Record<string, unknown>,
      headers: {
        Accept: "application/json",
        ...this.authHeaders,
      },
    });
    return response
  }

  enviarDocumentos(docs: DocumentoEmpresa[]) {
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

  cadastrarCertificado(payload: CertificadoPayload) {
    return this.httpClient.request<EmpresaCadastroResponse>({
      method: "post",
      version: "",
      url: "/v1/empresa/cadastrarcertificado",
      data: payload as unknown as Record<string, unknown>,
      headers: {
        Accept: "application/json",
        ...this.authHeaders,
      },
    });
  }

  assinarDocumentos() {
    return this.httpClient.request<EmpresaCadastroResponse>({
      method: "post",
      version: "",
      url: "/v1/empresa/documento-assinar",
      headers: {
        Accept: "application/json",
        ...this.authHeaders,
      },
    });
  }
}
