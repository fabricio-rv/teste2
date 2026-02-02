import type { SocioProlaboreDTO } from "@/DTO/pro-labore/registrar-socio/registrar";
import type { HttpClient } from "@/interface/HttpClient";

export interface ICadastroSocioProlaboreService {
  exec: (data: SocioProlaboreDTO[]) => Promise<CadastroSocioProlaboreResponse>;
}

interface CadastroSocioProlaboreResponse {
  sucesso: boolean;
  success?: boolean;
  mensagem?: string;
  data?: SocioProlaboreDTO[];
}

export class CadastroSocioProlaboreService implements ICadastroSocioProlaboreService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: SocioProlaboreDTO[]): Promise<CadastroSocioProlaboreResponse> {
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await this.httpClient.request<CadastroSocioProlaboreResponse>({
        url: "/prolabore/cadastro-admissao",
        method: "post",
        headers: headers,
        data,
      });

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao cadastrar sócio(s).");
      }

      const responseData = response.data as CadastroSocioProlaboreResponse;

      if (!responseData.sucesso) {
        throw new Error(responseData.mensagem || "Erro ao cadastrar sócio(s).");
      }

      return responseData;
    } catch (error) {
      console.error("❌ Erro no CadastroSocioProlaboreService:", error);
      throw error;
    }
  }
}
