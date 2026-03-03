import type { HttpClient } from '@/interface/HttpClient';

export interface PixRecorrentePublicoRequest {
  cpfCnpj: string;
  valor: number;
  customerId: string;
  planoId: number;
  priceId: number;
  contexto?: string;
}

export interface PixRecorrentePublicoResponse {
  sucesso: boolean;
  mensagem?: string;
  qrCodeImageUrl: string;
  pixCopiaECola: string;
  subscriptionId: string;
  correlationId: string;
  transactionId: string;
  valor: number;
}

export class PixRecorrentePublicoService {
  constructor(private httpClient: HttpClient) {}

  async exec(
    request: PixRecorrentePublicoRequest,
  ): Promise<PixRecorrentePublicoResponse> {
    const response =
      await this.httpClient.request<PixRecorrentePublicoResponse>({
        url: '/sistemaDePagamento/pagamentos/pix/recorrente/publica/criar',
        method: 'post',
        headers: { 'Content-Type': 'application/json' },
        data: {
          cpfCnpj: request.cpfCnpj,
          valor: request.valor,
          customerId: request.customerId,
          planoId: request.planoId,
          priceId: request.priceId,
          contexto: request.contexto ?? 'CADASTRO',
        },
      });

    if (!response.sucesso) {
      throw new Error(response.mensagem ?? 'Erro ao gerar PIX recorrente');
    }

    return response.data;
  }
}
