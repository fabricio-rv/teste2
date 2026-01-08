export interface NotaFiscalDTO {
  id: number;
  dataEmissao: string;
  valor: number;
  numeroNota: number;
  status: number;
  imagemBase64?: string;
  nomeCliente: string;
  clienteId?: string;
  tomadorNome?: string;
  discriminacao?: string;
  valorServico?: number;
  razaoSocialTomador?: string;
  cnpjPrestador?: string;
  servico_Valores_ValorLiquidoNfse?: number;
  boletosEmitidos?: BoletoEmitidoDTO[];
}

export interface BoletoEmitidoDTO {
  codigoBarra: string;
  pdfUrl: string;
  invoiceId: string;
  emitidoEm?: string;
}

export interface DetailsNFDTO {
  id: number;
  dataEmissao: string;
  naturezaOperacao: number;
  regimeEspecialTributacao: number;
  optanteSimplesNacional: boolean;
  incentivadorCultural: boolean;
  status: number;
  numero: number;
  itemListaServico: string;
  codigoTributacaoMunicipioPrestador: string;
  discriminacao: string;
  codigoMunicipioPrestador: string;
  valorServico: number;
  valorDeducoes: number;
  valorPis: number;
  valorCofins: number;
  valorInss: number;
  valorIr: number;
  valorCsll: number;
  issRetido: number;
  valorIssRetido: number;
  baseCalculo: number;
  aliquota: number;
  valorLiquidoNfse: number;
  descontoIncondicionado: number;
  descontoCondicionado: number;
  cnpjPrestador: string;
  inscricaoMunicipalPrestador: string;
  cpfCnpjTomador: string;
  razaoSocialTomador: string;
  enderecoTomador: string;
  numeroTomador: string;
  complementoTomador: string;
  bairroTomador: string;
  codigoMunicipioTomador: string;
  municipioTomador: string;
  ufTomador: string;
  cepTomador: string;
  telefoneTomador: string;
  emailTomador: string;
  mensagem: string;
  tomadorNome?: string;
  nomeCliente?: string;
  numeroNota?: string | number;
  boletosEmitidos?: Array<{
    emitidoEm: string;
    pdfUrl: string;
    codigoBarra: string;
  }>;
  clienteId?: string;
  servico_Valores_ValorLiquidoNfse?: number;
}

export type NotaFiscal = {
  id: string;
  numeroNota: string;
  nomeCliente: string;
  dataEmissao: string;
  status: "EMITIDA" | "CANCELED" | "PENDING";
  servico_Valores_ValorLiquidoNfse: number;
  boletosEmitidos: Array<{
    emitidoEm: string;
    pdfUrl: string;
    codigoBarra: string;
  }>;
  clienteId: string;
  tomadorNome?: string;
  discriminacao?: string;
  valorServico?: number;
  razaoSocialTomador?: string;
  cnpjPrestador?: string;
};
