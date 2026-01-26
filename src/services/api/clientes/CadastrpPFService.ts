import type { FormDataPF } from "@/DTO/clientes/cadastro";
import type { HttpClient } from "@/interface/HttpClient";

interface CadastrarPFResponse {
  data: string;
  success: boolean;
}

export interface ICadastrarPFService {
  exec: (data: FormDataPF) => Promise<CadastrarPFResponse>;
}

export class CadastrarPFService implements ICadastrarPFService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: FormDataPF): Promise<CadastrarPFResponse> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const token = localStorage.getItem("token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    try {
      const requestData = { ...data } as Record<string, unknown>;

      const response = await this.httpClient.request<CadastrarPFResponse>({
        url: "/clientes/cadastrar/cpf",
        method: "post",
        headers: headers,
        data: requestData,
      });

      if (!response.sucesso) {
        throw new Error("Falha ao cadastrar PF");
      }

      return response.data;
    } catch (error) {
      console.error("❌ Erro ao cadastrar PF:", error);
      throw error;
    }
  }
}
