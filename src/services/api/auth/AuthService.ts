import type { HttpClient } from "@/interface/HttpClient";
import type { IUserSession } from "@/types/session";
import type { RegisterState } from "@/utils/enums";

export interface LoginPayload {
  login: string;
  senha: string;
}

export interface AuthResponse extends IUserSession {
  refreshToken: string;
  expiresIn: number;
  estadoRegistro?: RegisterState;
  municipio: string;
  cpf: string;
}

export interface IAuthService {
  login: (payload: LoginPayload) => Promise<AuthResponse>;
  logout: (token: string) => Promise<void>;
  refresh: (refreshToken: string) => Promise<AuthResponse>;
  enviarLogs: (payload: AuthLogPayload) => Promise<boolean>;
}

export type AuthLogPayload = {
  nome: string;
  email: string;
  nomeEmpresa: string;
  ip: string;
  dataDeAcesso: string;
  tipo: string;
};

export class AuthService implements IAuthService {
  constructor(private readonly httpClient: HttpClient) {}

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await this.httpClient.request<AuthResponse>({
      method: "post",
      url: "/auth/login",
      version: "v1",
      data: payload as unknown as Record<string, unknown>,
    });

    if (!response.sucesso || !response.data) {
      const message = "Falha ao autenticar";
      throw new Error(message);
    }
    return response.data;
  }

  async logout(token: string): Promise<void> {
    const response = await this.httpClient.request<{ success: boolean }>({
      method: "post",
      url: "/api/Auth/logout",
      version: "",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.sucesso) {
      const message = "Falha ao encerrar sessão";
      throw new Error(message);
    }
  }

  async refresh(refreshToken: string): Promise<AuthResponse> {
    const response = await this.httpClient.request<AuthResponse>({
      method: "post",
      url: "/api/Auth/refresh-token",
      version: "",
      data: { refreshToken },
    });

    if (!response.sucesso || !response.data) {
      const message = "Falha ao renovar token";
      throw new Error(message);
    }

    return response.data;
  }

  async enviarLogs(payload: AuthLogPayload): Promise<boolean> {
    const response = await this.httpClient.request<{ sucesso: boolean }>({
      method: "post",
      url: "/v1/auth/enviar-logs",
      version: "",
      data: payload as unknown as Record<string, unknown>,
    });

    return response.sucesso === true;
  }
}
