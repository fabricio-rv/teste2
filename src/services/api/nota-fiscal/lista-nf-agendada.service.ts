import type { HttpClient } from "@/interface/HttpClient";

export interface ListaAgendadaNFResponse {
  idNotaFiscal: number;
  statusAgendamento: number;
  dias: number;
  dataAgendadaParaEmitir: Date;
  criadoEm: Date;
  nomeCliente: string;
  valorNota: number;
}

export interface IListaNFAgendadasService {
  exec: () => Promise<ListaAgendadaNFResponse[]>;
}

export class ListaNFAgendadasService implements IListaNFAgendadasService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }
  async exec(): Promise<ListaAgendadaNFResponse[]> {
    const headers: Record<string, string> = {};
    const token = localStorage.getItem("token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    try {
      const response = await this.httpClient.request<ListaAgendadaNFResponse[]>({
        url: "/notas/notas-agendadas",
        method: "get",
        headers: headers,
      });

      if (!response.sucesso) {
        throw new Error(response.mensagem || "Erro ao buscar a lista das NF agendadas");
      }

      return response.data;
    } catch (error: unknown) {
      console.error("❌ Erro no ListaNFAgendadasService.exec:", error);
      if (error instanceof Error) {
        throw new Error(error.message || "Erro ao buscar NF agendadas");
      }
      throw new Error("Erro ao buscar NF agendadas");
    }
  }
}
