import { MunicipioIBGE } from "@/DTO/nota-fiscal/municipio-ibge";

export interface IListMunicipiosService {
    exec: () => Promise<MunicipioIBGE[]>;
}

export class ListMunicipiosService implements IListMunicipiosService {
    async exec(): Promise<MunicipioIBGE[]> {
        try {
            const response = await fetch(
                "https://servicodados.ibge.gov.br/api/v1/localidades/municipios"
            );

            if (!response.ok) {
                throw new Error(`Erro ao buscar municípios: ${response.statusText}`);
            }
            
            const data = await response.json();
            return data as MunicipioIBGE[];
        } catch (error) {
            console.error('Erro no ListMunicipiosService:', error);
            throw new Error("Não foi possível carregar a lista de municípios");
        }
    }
}