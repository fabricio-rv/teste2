export interface Atividade {
    id: number;
    codigo: string;
    servico: string;
    descricao: string;
    aliquota: number;
}

export interface EnderecoSocio {
    cep: string | null;
    estado: string | null;
    cidade: string | null;
    bairro: string | null;
    logradouro: string | null;
    numero: string | null;
}

export interface Socio {
    id: number;
    socioAdministrador: boolean;
    nome: string;
    email: string;
    endereco: EnderecoSocio;
    dataNascimento: string;
    retiraProLabore: boolean;
    pisSocio: string;
    cpf: string | null;
    telefone: string | null;
    participacao: number;
    ddd: string;
    cargo: string;
    tipo: number;
    qualificacao: number;
    empresaId: number;
    dataInicial: string;
    tipoDocumento: string;
    dataEmissao: string;
    dataVencimento: string;
    estadoCivil: number;
    sexo: number;
    racaCor: number;
    escolaridade: number;
    nacionalidade: number;
    documentos: [];
}

export interface Empresa {
    id: number;
    regimeEspecialTributacao: number;
    optanteSimplesNacional: number;
    nomeFantasia: string;
    cnpj: string;
    razaoSocial: string;
    numero: string;
    complemento: string;
    bairro: string;
    municipio: string;
    uf: string;
    cep: string;
    codigoMunicipio: string;
    rua: string;
    pais: string;
    area: string;
    email: string;
    telefoneOficial: string;
    capitalSocial: number;
    naturezaJuridica: number;
    fundacao: string;
    atividades: Atividade[];
    atividadesEmpresa: any[];
    acronimoMe: string;
    socios: Socio[];
}

export interface ClienteFisico {
    id: number;
    cpf: string;
    nome: string;
    municipio: string;
    uf: string;
    logradouro: string;
    numero: string;
    bairro: string;
    cep: string;
}

export interface ClienteJuridico {
    id: number;
    inscricaoMunicipal: string;
    empresaId: number;
    empresa: Empresa;
}

export interface Cliente {
    id: number;
    usuarioId: number;
    imagemBase64: string;
    dataCadastro: string;
    status: boolean;
    telefone: string;
    email: string;
    customerStripe: string;
    tipoCliente: number;
    clienteFisico: ClienteFisico | null;
    clienteJuridico: ClienteJuridico | null;
}