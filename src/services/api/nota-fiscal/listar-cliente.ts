import { Cliente } from "@/DTO/listar-clientes";
import type { HttpClient } from "@/interface/HttpClient";

export interface ClientesData {
    clientes: Cliente[];
    totalClientesAtivos: number;
    total: number;
}

interface ApiResponseData {
    data: ClientesData;
    success: boolean;
    mensagem?: string;
}

export interface Pagination {
    page: number;
    limit?: number;
    search?: string;
}

export interface IListaClentesService {
    exec: (params: Pagination, token?: string) => Promise<ClientesData>;
}

export class ListaClentesService implements IListaClentesService {
    private httpClient: HttpClient;

    constructor(httpClient: HttpClient) {
        this.httpClient = httpClient;
    }

    async exec({ page, limit, search }: Pagination, token?: string): Promise<ClientesData> {
        const headers: Record<string, string> = {};

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await this.httpClient.request<ApiResponseData>({
            url: "/clientes/listar",
            method: "get",
            headers: headers,
            params: {
                pagina: page,
                itensPorPagina: limit,
                search
            },
        });

        if (!response.sucesso) {
            throw new Error(response.mensagem || "Falha ao buscar clientes!");
        }

        const apiResponseData = response.data;

        if (!apiResponseData.success) {
            throw new Error(apiResponseData.mensagem || "Falha ao buscar clientes!");
        }

        return apiResponseData.data;
    }
}