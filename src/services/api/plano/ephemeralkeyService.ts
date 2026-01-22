import type { HttpClient } from "@/interface/HttpClient";

interface EphemeralkeyResponse {
  data: string;
  success: boolean;
}

export interface IEphemeralkeyService {
  exec: (customerId: string) => Promise<EphemeralkeyResponse>;
}

export class EphemeralkeyService implements IEphemeralkeyService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(customerId: string): Promise<EphemeralkeyResponse> {
    try {
      const response = await this.httpClient.request<EphemeralkeyResponse>({
        url: `/stripe/gerar-ephemeralkey/{customerId}`,
        method: "post",
        headers: {
          customerId: customerId,
        },
      });

      if (!response.sucesso) {
        throw new Error("Falha ao buscar ephemeralkey");
      }

      return response.data;
    } catch (error) {
      console.error("❌ Falha ao buscar ephemeralkey:", error);
      throw error;
    }
  }
}
