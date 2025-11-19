export interface City {
    id: number;
    nome: string;
}

export interface IListMunicipiosProlaboreService {
    exec: (uf: string) => Promise<{ sucesso: boolean; cidades: City[] }>;
}

export class ListMunicipiosProlaboreService implements IListMunicipiosProlaboreService {
    async exec(uf: string): Promise<{ sucesso: boolean; cidades: City[] }> {
        try {
            const response = await fetch(
                `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`
            );

            if (!response.ok) {
                throw new Error(`Erro ao buscar municípios: ${response.statusText}`);
            }

            const data = await response.json();

            const cidades = data.map((municipio: any) => ({
                id: municipio.id,
                nome: municipio.nome
            }));

            cidades.sort((a: City, b: City) => a.nome.localeCompare(b.nome));

            return {
                sucesso: true,
                cidades
            };
        } catch (error) {
            console.error('Erro ao buscar municípios:', error);
            return {
                sucesso: false,
                cidades: []
            };
        }
    }
}