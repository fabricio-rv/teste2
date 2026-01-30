import type { HttpClient } from "@/interface/HttpClient";

export type VerificacaoEmailCadastradoDTO = {
  mensagem: string;
  sucesso: boolean;
  status: {
    bairro: string;
    cep: string;
    custumerId: string;
    emailJaCadastrado: boolean;
    dataPagamentoPix: Date;
    dataFatura: Date;
    logradouro: string;
    municipio: string;
    nome: string;
    numero: string;
    possuiSenha: boolean;
    telefone: string;
    uf: string;
    email: string;
    cpf: string;
  };
};

export interface IVerificacaoEmailCadastradoService {
  exec: (email: string) => Promise<VerificacaoEmailCadastradoDTO>;
}

export class VerificaçãoEmailCadastradoService implements IVerificacaoEmailCadastradoService {
  private httpClient: HttpClient;

  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  async exec(email: string): Promise<VerificacaoEmailCadastradoDTO> {
    const response = await this.httpClient.request<VerificacaoEmailCadastradoDTO>({
      url: `usuarios/public/usuarios/verificar-status`,
      method: "get",
      params: {
        email: email,
      },
    });

    if (!response.sucesso) {
      throw new Error(response.mensagem || "Falha ao buscar dados na verificação de email");
    }
    return response.data;
  }
}
