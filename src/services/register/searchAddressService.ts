import { HttpClient } from "@/interface/HttpClient";

export interface EnderecoResponse {
   estado: string;
   cidade: string;
   bairro: string;
   logradouro: string;
   cep?: string;
   latitude?: number;
   longitude?: number;
}

export interface ApiResponse {
   message: string; 
   mensagem?: string;
   endereco?: EnderecoResponse;
   data?: EnderecoResponse;
   sucesso: boolean

}

export class SearchAddressService {
   private httpClient: HttpClient;

   constructor(httpClient: HttpClient) {
      this.httpClient = httpClient;
   }

   async exec(cep: string): Promise<EnderecoResponse> {
      const response = await this.httpClient.request<ApiResponse>({
         url: `/Buscas/endereco/cep`,
         params: { cep },
      });

      if (!response.sucesso ) {
         throw new Error(response.mensagem || "Erro ao buscar endereço");
      }

      const endereco = response.data.endereco ;

      if (!endereco) {
         throw new Error("Endereço não encontrado na resposta");
      }

      return endereco;
   }
}