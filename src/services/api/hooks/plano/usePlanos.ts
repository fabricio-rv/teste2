import { apiClient } from "@/api";
import { useQuery } from "@tanstack/react-query";

export type PlanosDTO = {
    data: Plano[];
    success?: boolean;
    sucesso: boolean;
};

export type Plano = {
    id: number;
    nome: string;
    descricao: string;
    spans: string[];
    planoIdStripe: string;
    prices: Price[];
    ativo: boolean;
    criadoEm: string;
};

export type Price = {
    id: number;
    nome: string;
    span: string;
    preco: number;
    priceIdStripe: string;
    periodo: number;
    desconto: number;
    ativo: boolean;
    planoId: number;
    criadoEm: string;
};

async function fetchPlanos(): Promise<PlanosDTO> {
    return apiClient.get<PlanosDTO>("/sistemaDePagamento/planos");
}

export function usePlanos() {
    return useQuery({
        queryKey: ["planos"],
        queryFn: fetchPlanos,
        staleTime: 1000 * 60 * 5, // 5 minutos
    });
}
