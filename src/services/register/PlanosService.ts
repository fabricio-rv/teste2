import { HttpClient } from "@/interface/HttpClient";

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

export interface IGetPlanosService {
   exec: () => Promise<PlanosDTO>;
}

export class PlanosService implements IGetPlanosService {
   private httpClient: HttpClient;

   constructor(httpClient: HttpClient) {
      this.httpClient = httpClient;
   }

   async exec(): Promise<PlanosDTO> {
      const response = await this.httpClient.request<PlanosDTO>({
         url: "/sistemaDePagamento/planos",
         method: "get",
      });

      if (!response.sucesso) {
         throw new Error(response.mensagem || "Falha ao buscar planos");
      }

      return response.data;
   }
}