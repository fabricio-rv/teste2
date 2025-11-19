import { HttpClient } from "@/interface/HttpClient";

export interface ISendEmailUserService {
   exec: (email: string, senhaTemporaria: string) => Promise<unknown>;
}

export class SendEmailUserService implements ISendEmailUserService {
   private httpClient: HttpClient;

   constructor(httpClient: HttpClient) {
      this.httpClient = httpClient;
   }

   async exec(email: string, senhaTemporaria: string) {
      try {
         const response = await this.httpClient.request({
            method: "post",
            url: "/auth/enviar_email_usuario",
            data: { email, senhaTemporaria },
         });

         return response;
      } catch (error) {
         console.error("❌ Erro no SendEmailUserService:", error);
         throw error;
      }
   }
}