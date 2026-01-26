export interface PixPaymentRequest {
  planId: string;
  amount: number;
  correlationID?: string;
  customer?: {
    name: string;
    email: string;
    taxID?: string;
  };
}

export interface PixPaymentResponse {
  chargeId: string;
  correlationID: string;
  qrCodeImage: string;
  brCode: string;
  status: string;
  value: number;
  expiresIn: string;
}

export interface PixPaymentState {
  chargeId?: string;
  correlationID?: string;
  qrCodeImage?: string;
  brCode?: string;
  status?: string;
  transactionId: string;
  valorTotal: number;
  isLoading: boolean;
  error?: string;
}

export interface PixPaymentCheckResponse {
  status: "ACTIVE" | "COMPLETED" | "EXPIRED" | "ERROR";
  paidAt?: string;
  value?: number;
}
