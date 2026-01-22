export interface ListCustomerDTO {
  data: {
    clientes: Cliente[];
    totalClientesAtivos: number;
    total: number;
  };
  success: boolean;
  mensagem: string;
  // dados: CustomerDTO[];
  // totalClientesAtivos: number;
  // total: number;
  // totalInativos: number;
}

export interface Cliente {
  id: number;
  usuarioId: number;
  imagemBase64: string;
  dataCadastro: string;
  status: boolean;
  telefone: string;
  email: string;
  tipoCliente: 1 | 2;
  clienteFisico: ClienteFisico;
  clienteJuridico: ClienteJuridico;
}

export interface ClienteFisico {
  id: number;
  cpf: string;
  nome: string;
  municipio: string;
  uf: string;
}

export interface ClienteJuridico {
  id: number;
  inscricaoMunicipal: string;
  empresaId: number;
  empresa: Empresa;
}

export interface Empresa {
  id: number;
  regimeEspecialTributacao: number;
  optanteSimplesNacional: number;
  nomeFantasia: string;
  cnpj: string;
  razaoSocial: string;
  endereco: string;
  numero: string;
  complemento: string;
  bairro: string;
  codigoDoMunicipio: string;
  municipio: string;
  uf: string;
  cep: string;
  codigoMunicipio: string;
  rua: string;
  pais: string;
  area: string;
  email: string;
  telefoneOficial: string;
  capitalSocial: number;
  naturezaJuridica: number;
  fundacao: string;
  atividades: Atividade[];
  acronimoMe: string;
  membros: Membro[];
}

export interface Atividade {
  cod: string;
  descricao: string;
  servico: string;
  principal: boolean;
}

export interface Membro {
  id: number;
  nome: string;
  cpf: string;
  endereco: Endereco;
  telefone: string;
  ddd: string;
  tipo: number;
  cargo: string;
  participacao: number;
  qualificacao: number;
  dataInicial: string;
  empresaId: number;
}

interface Endereco {
  cep: string;
  estado: string;
  cidade: string;
  bairro: string;
  logradouro: string;
  numero: string;
}
