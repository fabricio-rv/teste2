
export type NewNF = {
    naturezaOperacao: number;
    codigoMunicipio: string;
    tipoServico: string;
    codigoTributacaoMunicipio: string;
    clientId: number;
    descricao: string;
    valorTotal: number; 
    aliqota?: number;
    tipoServicoSP?: string;
    recolherImposto: boolean;

}

export interface CreateAgendamentoDeNotaDTO {
    comAgendamento?: boolean;
    diaDoMesAgendado?: number;
    startDateAgendamento?: string | null;
    endDateAgendamento?: string | null;
}

export type GenerateNFDTO = {
    novaNota: NewNF,
    createAgendamentoDeNotaDTO?: CreateAgendamentoDeNotaDTO;
};

export interface GenerateNFResponse {
    notaId: number;
     sucesso: boolean;
     mensagem?: string;
}

export type NFDTO = {
    id: number
    dataEmissao: string
    servico_Valores_ValorLiquidoNfse: number
    status: 0 | 1
    tomadorNome: string
    imagemBase64: string
    usuarioDonoDaNotaId: number
    numeroNota: number
};

export interface ListNFResponse {
    list: NFDTO[];
    total: number;
    pagina: number;
    itensPorPagina: number;
    sucesso: boolean;
    mensagem?: string;
}

// Para boleto
export interface GenerateBoletoPayload {
    clienteId: number;
    valorCentavos: number;
    descricao: string;
    metodoPagamento: string;
    notaFiscalId: number;
}

export interface GenerateBoletoResponse {
    pdfUrl: string;
    codigoBarra: string;
    sucesso: boolean;
    mensagem?: string;
}

export type GenerateBoletoRequest = {
    [key: string]: unknown;
} & GenerateBoletoPayload;