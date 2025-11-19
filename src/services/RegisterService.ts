import { HttpClient } from "@/interface/HttpClient";

export interface RegisterUserDTO {
   nome: string;
   cpf: string;
   email: string;
   telefone?: string;
   endereco?: Endereco;
   atividadesRegistro: string;
}

type Endereco = {
   cep?: string;
   estado?: string;
   cidade?: string;
   bairro?: string;
   logradouro?: string;
   numero?: string;
};


export interface IRegisterService {
   exec: (data: RegisterUserDTO) => Promise<unknown>;
}

export class RegisterService implements IRegisterService {
   private httpClient: HttpClient;

   constructor(httpClient: HttpClient) {
      this.httpClient = httpClient;
   }

   async exec(data: RegisterUserDTO) {
      console.log("🔧 RegisterService.exec chamado com:", data);

      try {
         const response = await this.httpClient.request({
            method: "post",
            url: "/auth/cadastro",
            data,
         });

         console.log("📨 Resposta HTTP:", response);
         return response;
      } catch (error) {
         console.error("❌ Erro no RegisterService:", error);
         throw error;
      }
   }
}