import type { HttpClient } from '@/interface/HttpClient';

export interface PixRecorrenteRequest {
  valor: number;
  customerId?: string;
  planoId?: number;
  priceId?: number;
}

export interface PixRecorrenteResponse {
  sucesso: boolean;
  mensagem?: string;
  qrCodeImageUrl: string;
  pixCopiaECola: string;
  subscriptionId: string;
  correlationId: string;
  transactionId: string;
  valor: number;
}

export interface IPixRecorrenteService {
  exec: (request: PixRecorrenteRequest) => Promise<PixRecorrenteResponse>;
}

export class PixRecorrenteService implements IPixRecorrenteService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(request: PixRecorrenteRequest): Promise<PixRecorrenteResponse> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const token = localStorage.getItem('token');

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await this.httpClient.request<PixRecorrenteResponse>({
        url: '/sistemaDePagamento/pagamentos/pix/recorrente/criar',
        method: 'post',
        headers,
        data: {
          valor: request.valor,
          customerId: request.customerId,
          planoId: request.planoId,
          priceId: request.priceId,
        },
      });

      if (!response.sucesso) {
        throw new Error(response.mensagem ?? 'Falha ao gerar PIX recorrente');
      }

      return response.data;
    } catch (error) {
      console.error('❌ Falha ao gerar PIX recorrente:', error);
      throw error;
    }
  }
}
