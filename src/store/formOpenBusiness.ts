import { create } from "zustand";

export type DocumentationDTO = {
   pdfbase64: string;
   fileName: string;
}[];

const emptyDocumentation: DocumentationDTO = [];

interface Socio {
   escolaridade: number;
   nacionalidade: number;
   racaCor: number;
   sexo: number;
   estadoCivil: number;
   socioAdministrador: boolean;
   nome: string;
   email: string;
   endereco: {
      cep: string;
      estado: string;
      cidade: string;
      bairro: string;
      logradouro: string;
      numero: string;
   };
   dataNascimento: Date;
   retiraProLabore: boolean;
   pisSocio: string;
   cpf: string;
   telefone: string;
   participacao: number;
   cargo: string;
   ddd: string;
   tipo: number;
   qualificacao: number;
   dataInicial: Date;
   tipoDocumento: string;
   dataEmissao: Date;
   dataVencimento: Date;
   documentos: {
      documentoDeEmancipacao?: DocumentationDTO;
      documentoFrenteDocumento: DocumentationDTO;
      documentoVersoDocumento: DocumentationDTO;
      documentoComprovanteDeEndereco: DocumentationDTO;
   };
}

interface Atividade {
   codigo: string;
   servico?: string;
   descricao: string;
}

export interface BusinessNewFormData {
   quantidadeDeSocios: number;
   capitalSocial: number;
   razaoSocial: string;
   socios: Socio[];
   atividades: Atividade[];
   documentos: {
      documentoIptuDocumento: DocumentationDTO;
      documentoContratoDeLocacaoDocumento: DocumentationDTO;
      documentoAvcbDocumento: DocumentationDTO;
   };
}

interface BusinessFormState {
   formData: BusinessNewFormData;
   updateFormData: (data: Partial<BusinessNewFormData>) => void;
}

export const useBusinessFormStore = create<BusinessFormState>((set) => ({
   formData: {
      quantidadeDeSocios: 0,
      capitalSocial: 0,
      razaoSocial: "",
      socios: [],
      atividades: [],
      documentos: {
         documentoIptuDocumento: emptyDocumentation, 
         documentoContratoDeLocacaoDocumento: emptyDocumentation, 
         documentoAvcbDocumento: emptyDocumentation, 
      }
   },

   updateFormData: (data) =>
      set((state) => ({
         formData: { ...state.formData, ...data }
      })),
  
}));