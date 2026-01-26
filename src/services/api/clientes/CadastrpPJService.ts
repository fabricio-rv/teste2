import type { FormDataPJ } from "@/DTO/clientes/cadastro";
import type { HttpClient } from "@/interface/HttpClient";

interface CadastrarPJResponse {
  data: string;
  success: boolean;
}

export interface ICadastrarPJService {
  exec: (data: FormDataPJ) => Promise<CadastrarPJResponse>;
}

export class CadastrarPJService implements ICadastrarPJService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: FormDataPJ): Promise<CadastrarPJResponse> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    try {
      const requestData = { ...data } as Record<string, unknown>;

      const response = await this.httpClient.request<CadastrarPJResponse>({
        url: "/clientes/cadastrar/cnpj",
        method: "post",
        headers: headers,
        data: requestData,
      });

      if (!response.sucesso) {
        throw new Error("Falha ao cadastrar PJ");
      }
      return response.data;
    } catch (error) {
      console.error("❌ Erro ao cadastrar PJ:", error);
      throw error;
    }
  }
}
