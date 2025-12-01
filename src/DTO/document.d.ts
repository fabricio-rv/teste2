export interface IDocumento {
    pdfbase64: string;
    fileName: string;
}

export type IDocumentionAccountantChangeServiceDTO = IDocumento[];

export interface IDocumentionPartnerServiceDTO {
    socioId: number;
    //cpfSocio: string; 
    documentos: IDocumento[]; 
}

