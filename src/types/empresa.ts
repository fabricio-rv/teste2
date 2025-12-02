export type EnderecoEmpresa = {
  cep: string;
  estado: string;
  cidade: string;
  bairro: string;
  logradouro: string;
  numero: string;
};

export type AtividadeEmpresa = {
  codigo: string;
  servico: string;
  descricao: string;
};

export type EmpresaCadastroPayload = {
  razaoSocial: string;
  telefone: string;
  area: string;
  email: string;
  capitalSocial: number;
  endereco: EnderecoEmpresa;
  atividades: AtividadeEmpresa[];
};

export type EmpresaCadastroResponse = {
  sucesso: boolean;
  mensagem: string;
};

export type AtividadesResponse = {
  mensagem: string;
  sucesso: boolean;
  atividades: AtividadeEmpresa[];
  dados?: AtividadeEmpresa[];
  total: number;
};

export type DocumentoEmpresa = {
  pdfbase64: string;
  fileName: string;
};
