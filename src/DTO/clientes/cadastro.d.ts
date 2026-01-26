export interface FormDataPF {
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
  cep: string;
  logradouro: string;
  numero: string;
  bairro: string;
  municipio: string;
  uf: string;
  imagemBase64?: string;
}

export interface FormDataPJ {
  cnpjEmpresa: string;
  email: string;
  telefone: string;
  inscricaoMunicipal: string;
  imagemBase64?: string;
}

export interface ViaCEPResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro: string;
}
