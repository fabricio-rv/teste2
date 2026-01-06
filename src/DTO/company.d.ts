export type AtividadeDTO = {
  codigo: string;
  descricao: string;
  servico: string;
};

export interface CompanySocioDTO {
  temChaveStripe: boolean;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
}
