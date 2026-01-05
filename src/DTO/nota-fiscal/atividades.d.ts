export type AtividadeSPDTO = {
  codigo: string;
  descricao: string;
  servico: string;
  aliqota: number;
};

export interface AtividadeEmpresaDTO {
  codigo: string;
  descricao: string;
  servico?: string;
};

export interface AtividadeSPFormatada {
  label: string;
  value: string;
  descricaoCompleta: string;
  aliqota: number;
}

export interface AtividadeEmpresaFormatada {
  label: string;
  value: string;
  servico: string;
}
