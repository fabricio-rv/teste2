// services/api/nota-fiscal/generate-nf.service.ts
import { NewNF } from "@/DTO/nota-fiscal/nova-nota";
import type { HttpClient } from "@/interface/HttpClient";


export class GenerateNFService {
  constructor(private httpClient: HttpClient) { }

  async exec(payload: NewNF): Promise<{ notaId: number }> {
    const token = localStorage.getItem("token")
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    console.log("📤 Payload limpo para envio:", JSON.stringify(payload, null, 2));

    const response = await this.httpClient.request<{ notaId: number }>({
      url: "/notas/nova_nota", 
      method: "post",
      headers,
      data: payload, 
    });

    if (!response.sucesso) {
      throw new Error(response.mensagem || "Erro ao gerar nota fiscal");
    }

    return response.data;
  }
}