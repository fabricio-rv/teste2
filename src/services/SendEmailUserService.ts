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
      console.log("🔧 SendEmailUserService.exec chamado com:", { email, senhaTemporaria });

      try {
         const response = await this.httpClient.request({
            method: "post",
            url: "/auth/enviar_email_usuario",
            data: { email, senhaTemporaria },
         });

         console.log("📨 Resposta HTTP:", response, senhaTemporaria);
         return response;
      } catch (error) {
         console.error("❌ Erro no SendEmailUserService:", error);
         throw error;
      }
   }
}