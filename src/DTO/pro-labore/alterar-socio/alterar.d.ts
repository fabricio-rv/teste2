export interface DependenteFormDataDTO {
  id: number;
  nome: string;
  cpf: string;
  dataNasc: Date;
  parentesco: string;
  sexo: number;
  estadoCivil: number;
  escolaridade: number;
  formaControleIR: number;
  fumante: number;
  consomeAlcool: number;
}

export interface EnderecoFormDataDTO {
  cep: string;
  estado: string;
  cidade: string;
  bairro: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  tipoLogradouro: number;
}

export interface ColaboradorFormDataDTO {
  id?: number;
  codigoFuncPessoa?: string;
  nome: string;
  cpf: string;
  dataAdmissao: Date;
  dataNasc: Date;
  endereco: EnderecoFormData;
  email: string;
  telefone: string;
  ufNasc: string;
  cidadeNasc: string;
  sexo: number;
  racaCor: number;
  // Deficiências (2 = Não, 1 = Sim)
  defFisica: number;
  defVisual: number;
  defAuditiva: number;
  defIntelectual: number;
  defPental: number;
  defCota: number;
  defReabilitado: number;
  estadoCivil: number;
  escolaridade: number;
  tipoContrato: number;
  optanteFGTS: number;
  tipoVinculo: number;
  categoriaContrato: number;
  categoriaESocial: number;
  tipoSalario: number;
  salario: number;
  agenteNocivo: string;
  jaExposto: number;
  nomeMae: string;
  indicativoAdmissao: number;
  tipoAdmissao: number;
  tipoRegimePrevidenciario: number;
  tipoRegimeTrabalhista: number;
  dependentes: DependenteFormDataDTO[];
}

export interface ProlaboreFormDataDTO {
  quantidadeDeColaboradores: number;
  socios: ColaboradorFormDataDTO[];
}

export interface SocioProlaboreDTO {
  id: number;
  codigoFuncPessoa: string;
  nome: string;
  cpf: string;
  dataNasc: Date;
  dataAdmissao: Date;
  endereco: {
    cep: string;
    estado: string;
    cidade: string;
    bairro: string;
    logradouro: string;
    numero: string;
    complemento?: string;
    tipoLogradouro: string;
  };
  telefone: string;
  email: string;
  ufNasc: string;
  cidadeNasc: string;
  sexo: number;
  racaCor: number;
  defFisica: boolean;
  defVisual: boolean;
  defAuditiva: boolean;
  defPental: boolean;
  defIntelectual: boolean;
  defReabilitado: boolean;
  defCota: boolean;
  estadoCivil: number;
  escolaridade: number;
  salario: number;
  tipoSalario: string;
  agenteNocivo: string;
  jaExposto: string;
  nomeMae: string;
  tipoRegimePrevidenciario: string;
  tipoRegimeTrabalhista: string;
  tipoAdmissao: string;
  tipoContrato: string;
  optanteFGTS: boolean;
  tipoVinculo: string;
  categoriaContrato: string;
  categoriaESocial: string;
  indicativoAdmissao: string;
  dependentes?: Array<{
    nome: string;
    dataNasc: Date;
    parentesco: string;
    cpf: string;
    sexo: number;
    estadoCivil: number;
    escolaridade: number;
    formaControleIR: string;
    fumante: boolean;
    consomeAlcool: boolean;
  }>;
}
