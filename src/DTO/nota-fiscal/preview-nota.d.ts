export interface NewNF {
    naturezaOperacao: string | number;
    codigoMunicipio: string;
    tipoServico?: string;
    codigoTributacaoMunicipio: string;
    clientId: number;
    descricao: string;
    valorTotal: number;
    recolherImposto: boolean;
    aliqota?: number;
    tipoServicoSP?: string;
}

export interface NFPreviewResponse {
    sucesso: boolean;
    mensagem?: string;
    data?: {
        url: string;
        fileName: string;
        base64?: string; 
    };
}

export interface NotaFiscalCompleta {
    id: number;
    numeroNota: string;
    status: string;
    dataEmissao: string;
    valorTotal: number;
    clienteNome: string;
    clienteId: number;
    naturezaOperacao: string;
    codigoMunicipio: string;
    tipoServico: string;
    descricao: string;
}