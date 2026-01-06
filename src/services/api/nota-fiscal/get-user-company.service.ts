// services/api/company/get-user-company.service.ts
import { httpClientInstance } from "@/services/httpClientInstance";

export type CompanySocioDTO = {
    mensagem: string;
    sucesso: boolean;
    cnpj: string;
    id: number;
    razaoSocial: string;
    nomeFantasia: string;
    telefone: string;
    area: string;
    email: string;
    capitalSocial: number;
    naturezaJuridica: number;
    socios: [];
    numeroSociosProlabore: number;
    temChaveStripe: boolean;
    endereco: {
        cep: string;
        estado: string;
        cidade: string;
        bairro: string;
        logradouro: string;
        numero: string;
        complemento: null,
        tipoLogradouro: null
    };
    atividades: {
        codigo: string;
        descricao: string;
        servico: string;
        principal: boolean
    };
};

export interface IGetUserCompanyService {
    exec: () => Promise<CompanySocioDTO>;
}

export class GetUserCompanyService implements IGetUserCompanyService {
    private httpClient = httpClientInstance;

    async exec(): Promise<CompanySocioDTO> {
        try {
            const token = localStorage.getItem("token");
            const headers: Record<string, string> = {};
            if (token) {
                headers.Authorization = `Bearer ${token}`;
            }

            const response = await this.httpClient.request<CompanySocioDTO>( {
                url: "/empresa/buscar",
                method: "get",
                headers: headers,
            });

            // Verifica se tem sucesso na resposta (como no seu app)
            if (response.sucesso === false) {
                throw new Error("Falha ao buscar dados da empresa");
            }

            return response.data;
        } catch (error: any) {
            console.error("❌ Erro ao buscar empresa:", error);
            throw new Error(
                error.response?.data?.message ||
                error.message ||
                "Não foi possível carregar informações da empresa"
            );
        }
    }
}