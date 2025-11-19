import { HttpClient } from "@/interface/HttpClient";

export type CheckoutCardDTO = {
    priceStripeId: string
    costumerStripeId: string,
    planoId: number,
    priceId: number,
    paymentMethod: string,
    setup_future_usage: string
}

export interface ICheckoutCardService {
    exec: (data: CheckoutCardDTO) => Promise<CheckoutCardResponse>;
}

interface CheckoutCardResponse {
    sucesso: boolean;
    clientSecret?: string;
    mensagem?: string;
    error?: string;
}

export class CheckoutCardService implements ICheckoutCardService {
    private httpClient: HttpClient;

    constructor(httpClient: HttpClient) {
        this.httpClient = httpClient;
    }

    async exec(data: CheckoutCardDTO) {
        console.log("🔧 CheckoutCardService.exec chamado com:", data);

        try {
            const response = await this.httpClient.request<CheckoutCardResponse>({
                method: "post",
                url: "/stripe/checkout-cartao",
                data,
            });

            console.log("📨 Resposta HTTP:", response);
            return response;
        } catch (error) {
            console.error("❌ Erro no CheckoutCardService:", error);
            throw error;
        }
    }
}