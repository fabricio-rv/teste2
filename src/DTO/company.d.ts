export type AtividadeDTO = {
  codigo: string;
  descricao: string;
  servico: string;
};

export interface CompanySocioDTO {
  temChaveStripe: boolean;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
}

export type CompanyFoundDTO = {
  nome: string;
  cnpj: string;
  razaoSocial: string;
  municipio: string;
  natureza: string;
  fundacao: string;
  atividadePrincipal: string;
  estatus: string;
  atividadesSecundarias: AtividadeDTO[];
  acronimoMe: string;
  membros: unknown[];
  telefone: string;
  area: string;
  email: string;
  codigoMunicipio: string;
  rua: string;
  numero: string;
  bairro: string;
  estado: string;
  cep: string;
  pais: string;
  mensagem: string;
  sucesso: boolean;
  atividades: AtividadeDTO[];
  capitalSocial: number;
  naturezaJuridica: number;
  inscricaoMunicipal: number;
};
