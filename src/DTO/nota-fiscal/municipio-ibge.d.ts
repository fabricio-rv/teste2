export interface MunicipioIBGE {
    id: number;
    nome: string;
    microrregiao: Microrregiao;
    regiaoImediata: RegiaoImediata;
}

export interface Microrregiao {
    id: number;
    nome: string;
    mesorregiao: Mesorregiao;
}

export interface Mesorregiao {
    id: number;
    nome: string;
    UF: UF;
}

export interface RegiaoImediata {
    id: number;
    nome: string;
    regiaoIntermediaria: RegiaoIntermediaria;
}

export interface RegiaoIntermediaria {
    id: number;
    nome: string;
    UF: UF;
}

export interface UF {
    id: number;
    sigla: string;
    nome: string;
    regiao: Regiao;
}

export interface Regiao {
    id: number;
    sigla: string;
    nome: string;
}
