import type { HttpClient } from "@/interface/HttpClient";

export interface IPeriodoCalculoAutomaticoSevice {
  exec: (idEmpresa: number, dia: number) => Promise<periodoCalculoAutomaticoResponse>;
}

interface periodoCalculoAutomaticoResponse {
  sucesso: boolean;
  success?: boolean;
  mensagem?: string;
  data?: string;
}

export class PeriodoCalculoAutomaticoSevice implements IPeriodoCalculoAutomaticoSevice {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(idEmpresa: number, dia: number): Promise<periodoCalculoAutomaticoResponse> {
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await this.httpClient.request<periodoCalculoAutomaticoResponse>({
        url: `empresa/empresas/${idEmpresa}/periodo-calculo/manual`,
        method: "post",
        headers: headers,
        data: {
          dia: dia,
        },
      });

      if (!response.sucesso) {
        throw new Error(
          response.mensagem ||
            "Erro em ativar modo automatico, se o erro persistir contate o suporte",
        );
      }

      return {
        sucesso: response.sucesso,
      };
    } catch (error) {
      console.error("❌ Erro em ativar modo automatico:", error);
      throw error;
    }
  }
}
