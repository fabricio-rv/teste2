import { AtividadeDTO } from "@/DTO/company";
import { HttpClient } from "@/interface/HttpClient";

export interface IListBusinessActivitiesService {
   exec: () => Promise<AtividadeDTO[]>;
}

export class ListBusinessActivitiesService implements IListBusinessActivitiesService {
   private httpClient: HttpClient;

   constructor(httpClient: HttpClient) {
      this.httpClient = httpClient;
   }

   async exec(): Promise<AtividadeDTO[]> {
      const headers: Record<string, string> = {};

      
      headers['Authorization'] = `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxOTciLCJqdGkiOiJiODY1OTRhZS02M2M1LTQ1YTctOTliZS01M2Y3OGU3MTFhYTgiLCJ0eXAiOiJBcHAiLCJzdiI6IjEiLCJleHAiOjE3NjQ2MDUyODgsImlzcyI6Imh0dHA6Ly9MeWJiZXIuY29tIiwiYXVkIjoiaHR0cDovL0x5YmJlci5jb20ifQ.XQNRbx5uK4ccIfKfOwIEgRLpS2Mc3_vfF4Pu7-wzDqE`;
    
      const response = await this.httpClient.request<AtividadeDTO[]>({
         url: "/Buscas/atividades",
         method: "get",
         params: { page: 1, limit: 100000 },
         headers: headers
      });

      if (!response.sucesso) {
         throw new Error("Erro ao buscar atividades");
      }

      // Retorna os dados diretamente
      return response.data;
   }
}