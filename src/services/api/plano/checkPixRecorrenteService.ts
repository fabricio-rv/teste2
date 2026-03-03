import type { HttpClient } from '@/interface/HttpClient';
import type { CheckPixResponse } from './checkPixService';

export interface ICheckPixRecorrenteService {
  exec: (transactionId: string) => Promise<CheckPixResponse>;
}

export class CheckPixRecorrenteService implements ICheckPixRecorrenteService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(transactionId: string): Promise<CheckPixResponse> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const token = localStorage.getItem('token');

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await this.httpClient.request<CheckPixResponse>({
        url: `/sistemaDePagamento/pagamentos/pix/recorrente/validar/${transactionId}`,
        method: 'get',
        headers,
      });

      if (!response.sucesso) {
        throw new Error('Falha ao confirmar pagamento recorrente');
      }

      return response.data;
    } catch (error) {
      console.error('❌ Falha ao confirmar pagamento recorrente:', error);
      throw error;
    }
  }
}
