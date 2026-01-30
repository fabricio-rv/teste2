export type SociosProLaboreDTO = {
  id: number;
  codigoFuncPessoa: string;
  nome: string;
  cpf: string;
  dataNasc: Date;
  dataAdmissao: Date;
  endereco: EnderecoDTO;
  telefone: string;
  email: string;
  ufNasc: string;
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
  agenteNocivo: string; //ok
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
  cidadeNasc: string;
  indicativoAdmissao: string;
  dependentes: DependenteDTO[];
};

export type EnderecoDTO = {
  cep: string;
  estado: string;
  cidade: string;
  bairro: string;
  logradouro: string;
  numero: string;
  complemento: string;
  tipoLogradouro: string;
};

export type DependenteDTO = {
  id: number;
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
};
