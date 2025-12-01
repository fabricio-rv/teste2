import type { IDocumentionAccountantChangeServiceDTO } from "@/DTO/document";
import type { HttpClient } from "@/interface/HttpClient";

export interface IDocumentionAccountantChange {
  exec: (data: IDocumentionAccountantChangeServiceDTO) => Promise<unknown>;
}

export class DocumentionAccountantChangeService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(data: IDocumentionAccountantChangeServiceDTO) {
    const headers: Record<string, string> = {};

    headers.Authorization = `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyMDciLCJqdGkiOiIwMDM5NmQzYy0xMDUzLTQ4YjEtOTllMi03YjgyOTFhNzY2OTQiLCJ0eXAiOiJBcHAiLCJzdiI6IjEiLCJleHAiOjE3NjQ2MDcwMjgsImlzcyI6Imh0dHA6Ly9MeWJiZXIuY29tIiwiYXVkIjoiaHR0cDovL0x5YmJlci5jb20ifQ.Sb17jf5KAkM7PxZrZYjXS4uHKQ1JM1UDTkrLFDSV7mE`;

    const response = await this.httpClient.request({
      url: "/empresa/enviardocumentos_empresa",
      method: "post",
      data: data as unknown as Record<string, unknown>,
      headers: headers,
    });

    if (!response.sucesso) {
      throw new Error("Erro ao enviar documentos da empresa");
    }

    return response;
  }
}
