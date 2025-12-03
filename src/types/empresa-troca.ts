import type { AtividadeEmpresa } from "@/types/empresa";

export type BuscaCnpjResponse = {
  nome: string;
  cnpj: string;
  razaoSocial: string;
  municipio: string;
  fundacao: string;
  atividades?: AtividadeEmpresa[];
  atividadesEmpresa?: {
    idEmpresa: number;
    atividade: AtividadeEmpresa & { id: number };
    idAtividade: number;
    principal: boolean;
  }[];
  optanteSimplesNacional?: number;
  eRegimeEspecialTributacao?: number;
  capitalSocial?: number;
  naturezaJuridica?: number;
  acronimoMe?: string;
  membros?: {
    nome: string;
    tipo: string;
    faixaEtaria: string;
    desdeQuando: string;
    cargo: string;
  }[];
  telefone?: string;
  area?: string;
  email?: string;
  codigoMunicipio?: string;
  rua?: string;
  numero?: string;
  bairro?: string;
  estado?: string;
  cep?: string;
  pais?: string;
  mensagem?: string;
};

export type ContadorAntigo = {
  nome: string;
  telefone: string;
  email: string;
};

export type TrocaContadorPayload = {
  teveContador: boolean;
  contadorAntigo?: ContadorAntigo;
  teveFuncionariosUltimosDozeMeses: boolean;
  temFuncionariosAtivos: boolean;
  pendencia: number;
  cnpj: string;
  inscricaoMunicipal?: string;
  razaoSocial: string;
  cep: string;
  telefone: string;
  codigoMunicipio: string;
  uf: string;
  bairro: string;
  rua: string;
  numero: string;
  area: string;
  municipio: string;
  regimeTributario: string;
  quantidadeSocios?: number;
  inicioContabilidade?: string;
  temAlvara: boolean;
  registroConselhoClasse: boolean;
  descricaoAtividades: string;
  possuiCertificadoDigital: boolean;
  dataVencimentoCertificado?: string;
  naturezaJuridica?: number;
  capitalSocial?: number;
  acronimoMe?: string;
  senhaCertificado?: string;
  fundacao?: string;
};

export type CertificadoPayload = {
  certificadoBase64: string;
  senha: string;
};
