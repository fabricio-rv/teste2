import type { HttpClient } from "@/interface/HttpClient";

export interface ReemitirBoletoDTO {
    clienteId: number;
    valorCentavos: number;
    descricao: string;
    metodoPagamento: string;
    notaFiscalId: number;
}

export interface ReemitirBoletoResponse {
    codigoBarra: string;
    pdfUrl: string;
    invoiceId: string;
}

export interface IReemitirBoletoService {
    exec: (data: ReemitirBoletoDTO) => Promise<ReemitirBoletoResponse>;
}

export class ReemitirBoletoService implements IReemitirBoletoService {
    private httpClient: HttpClient;

    constructor(httpClient: HttpClient) {
        this.httpClient = httpClient;
    }

    async exec(data: ReemitirBoletoDTO): Promise<ReemitirBoletoResponse> {
        const headers: Record<string, string> = {
            "Content-Type": "application/json",
        };
        const token = localStorage.getItem("token");

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const requestData: Record<string, unknown> = {
            clienteId: data.clienteId,
            valorCentavos: data.valorCentavos,
            descricao: data.descricao,
            metodoPagamento: data.metodoPagamento,
            notaFiscalId: data.notaFiscalId
        };

        const response = await this.httpClient.request<ReemitirBoletoResponse>({
            url: "/sistemaDePagamento/cliente/reemitir-boleto",
            method: "post",
            headers: headers,
            data: requestData, 
        });

        if (!response.sucesso) {
            throw new Error("Falha ao alterar data de vencimento de boleto");
        }

        return response.data;
    }
}