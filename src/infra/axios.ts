import axios, { AxiosHeaders, type AxiosInstance } from "axios";
import type { HttpClient, IUseApiConfig, ResponseApi } from "@/interface/HttpClient";

const API_URL = import.meta.env.VITE_API_URL;
const API_TIMEOUT = import.meta.env.VITE_API_TIMEOUT;
const IS_DEV = import.meta.env.DEV;

class AxiosAdapter implements HttpClient {
  private apiClient: AxiosInstance;

  constructor() {
    // Timeout estendido para 5 minutos para evitar cancelamento durante o fluxo de troca de contador
    this.apiClient = axios.create({
      baseURL: API_URL,
      timeout: Number(API_TIMEOUT) || 300000,
      withCredentials: false,
    });

    this.apiClient.interceptors.request.use(
      (requestConfig) => {
        const headers = new AxiosHeaders({
          "Content-Type": "application/json",
        });

        // Mescla os headers da configuração da requisição
        if (requestConfig.headers) {
          Object.entries(requestConfig.headers).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
              headers.set(key, value);
            }
          });
        }

        requestConfig.headers = headers;
        return requestConfig;
      },
      (error) => {
        if (IS_DEV) {
          console.error("❌ Erro no request interceptor:", error);
        }
        return Promise.reject(error);
      },
    );

    this.apiClient.interceptors.response.use(
      (response) => {
        return response;
      },
      (error) => {
        if (IS_DEV) {
          console.error("❌ Axios Response Error:", {
            status: error.response?.status,
            data: error.response?.data,
            url: error.config?.url,
            message: error.message,
            code: error.code,
          });
        }

        return Promise.reject(error);
      },
    );
  }

  async request<ResponseSuccess>(config: IUseApiConfig): Promise<ResponseApi<ResponseSuccess>> {
    try {
      const version = config.version ?? "v1";
      const base = API_URL?.replace(/\/+$/, "") || "";
      const versionPath = version ? `/${version.replace(/^\/+/, "")}` : "";
      const urlPath = config.url?.startsWith("/") ? config.url : `/${config.url ?? ""}`;

      const requestConfig = {
        method: config.method || "get",
        url: urlPath,
        baseURL: `${base}${versionPath}`,
        params: config.params,
        data: config.data,
        headers: config.headers || {},
      };

      if (IS_DEV) {
        console.log("🔗 Fazendo requisição:", {
          url: `${requestConfig.baseURL}${requestConfig.url}`,
          method: requestConfig.method,
          headers: requestConfig.headers,
        });
      }

      const response = await this.apiClient(requestConfig);

      return {
        sucesso: true,
        status: response.status,
        data: response.data,
      };
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (IS_DEV) {
          console.error("❌ Erro na requisição AxiosAdapter:");
          console.error("🔍 Detalhes do erro Axios:");
          console.error("Mensagem:", error.message);
          console.error("Código:", error.code);

          if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Dados do erro:", error.response.data);
            console.error("Headers:", error.response.headers);
          } else if (error.request) {
            console.error("❌ Nenhuma resposta recebida - Verifique:");
            console.error("1. Servidor está rodando?");
            console.error("2. URL está correta?");
            console.error("3. Problema de CORS?");
            console.error("4. Conexão com internet?");
          }
        }

        if (error.response) {
          return {
            sucesso: false,
            status: error.response.status,
            error: error.message,
            mensagem: error.response.data?.message || error.message,
          } as unknown as ResponseApi<ResponseSuccess>;
        } else if (error.request) {
          return {
            sucesso: false,
            status: 0,
            error: "Network Error",
            mensagem: "Erro de conexão. Verifique sua internet.",
          } as unknown as ResponseApi<ResponseSuccess>;
        }
      }

      // Erro inesperado
      if (IS_DEV) {
        console.error("❌ Erro inesperado:", error);
      }
      return {
        sucesso: false,
        status: 500,
        error: error instanceof Error ? error.message : String(error),
        mensagem: "Erro interno do servidor",
      } as unknown as ResponseApi<ResponseSuccess>;
    }
  }
}

export { AxiosAdapter };
