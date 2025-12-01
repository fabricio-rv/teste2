import type { HttpClient } from "@/interface/HttpClient";

interface Endereco {
  cep: string;
  estado: string;
  cidade: string;
  bairro: string;
  logradouro: string;
  numero: string;
}

interface Atividade {
  codigo: string;
  servico?: string;
  descricao: string;
}

interface BusinessNewFormData {
  capitalSocial: number;
  razaoSocial: string;
  telefone: string;
  area: string;
  email: string;
  endereco: Endereco;
  atividades: Atividade[];
}

type ResponseSuccess<T> = {
  sucesso: true;
  status: number;
  data: T;
};

type ResponseError = {
  status: number;
  mensagem: string;
  sucesso: false;
};

export interface NewCompany {
  exec: (data: BusinessNewFormData) => Promise<unknown>;
}

// Função helper para logs detalhados
const logError = (label: string, error: unknown) => {
  try {
    console.log(`${label}:`, JSON.stringify(error, null, 2));
  } catch {
    console.log(`${label}:`, error);
  }
  console.error(`${label}:`, error);
};

export interface NewCompanyResponse {
  sucesso: boolean;
  mensagem: string;
  socios?: Array<{
    socioId: number;
    cpfSocio: string;
  }>;
}

export class NewCompanyService implements NewCompany {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: BusinessNewFormData): Promise<NewCompanyResponse> {
    // Log detalhado do payload
    //logError("dados basicos de cadastrar nova empresa (empresa e sócios)", data);
    const headers: Record<string, string> = {};

    headers.Authorization = `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyMDciLCJqdGkiOiIwMDM5NmQzYy0xMDUzLTQ4YjEtOTllMi03YjgyOTFhNzY2OTQiLCJ0eXAiOiJBcHAiLCJzdiI6IjEiLCJleHAiOjE3NjQ2MDcwMjgsImlzcyI6Imh0dHA6Ly9MeWJiZXIuY29tIiwiYXVkIjoiaHR0cDovL0x5YmJlci5jb20ifQ.Sb17jf5KAkM7PxZrZYjXS4uHKQ1JM1UDTkrLFDSV7mE`;

    try {
      const response = await this.httpClient.request({
        url: "/empresa/cadastrar_empresa",
        method: "post",
        data: data as unknown as Record<string, unknown>,
        headers: headers,
      });

      //logError("Resposta da API", response);

      if (response.sucesso) {
        // Faz o cast para ResponseSuccess e acessa data
        const successResponse = response as ResponseSuccess<NewCompanyResponse>;
        return successResponse.data;
      } else {
        // É um ResponseError
        const errorResponse = response as ResponseError;
        throw new Error(errorResponse.mensagem || "Erro ao enviar dados de nova empresa");
      }
    } catch (error: unknown) {
      logError("Erro na requisição", error);

      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        (error as { response?: { data?: { mensagem?: string; message?: string } } }).response?.data
      ) {
        const apiError = (error as { response: { data: { mensagem?: string; message?: string } } })
          .response.data;
        throw new Error(apiError.mensagem || apiError.message || "Erro interno do servidor");
      }

      if (error instanceof Error) {
        throw new Error(error.message || "Erro de conexão");
      }

      throw new Error("Erro de conexão");
    }
  }
}
