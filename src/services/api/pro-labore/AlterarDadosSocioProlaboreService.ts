import type { SocioProlaboreDTO } from "@/DTO/pro-labore/registrar-socio/registrar";
import type { HttpClient } from "@/interface/HttpClient";

export interface IAlterarDadosSocioProlaboreServiceService {
  exec: (data: SocioProlaboreDTO[]) => Promise<AlterarDadosSocioProlaboreServiceResponse>;
}

interface AlterarDadosSocioProlaboreServiceResponse {
  sucesso: boolean;
  success?: boolean;
  mensagem?: string;
  data?: SocioProlaboreDTO[];
}

export class AlterarDadosSocioProlaboreService
  implements IAlterarDadosSocioProlaboreServiceService
{
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: SocioProlaboreDTO[]): Promise<AlterarDadosSocioProlaboreServiceResponse> {
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const response = await this.httpClient.request<AlterarDadosSocioProlaboreServiceResponse>({
        url: "/prolabore/alterar-admissao",
        method: "post",
        headers: headers,
        data,
      });

      if (!response.sucesso) {
        throw new Error(
          response.mensagem || "Erro ao altear do dados, se o erro persistir contate o suporte",
        );
      }
      return response.data;
    } catch (error) {
      console.error("❌ Erro no CadastroSocioProlaboreService:", error);
      throw error;
    }
  }
}
