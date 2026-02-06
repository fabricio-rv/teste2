export type IdEmpresaAgendadorServiceDTO = {
  empresaId: number;
  razaoSocial: string;
  cnpj: string;
  periodoCalculoAutomatico: boolean;
  diaPeriodoCalculo: number;
};

export type PeriodoCalculoManualDTO = {
  idEmpresa: number;
  dia: number;
};
