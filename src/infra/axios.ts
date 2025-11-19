import { HttpClient, IUseApiConfig, ResponseApi } from '@/interface/HttpClient';
import axios, { AxiosInstance, AxiosHeaders } from 'axios';

const API_URL = import.meta.env.VITE_API_URL;
const API_TIMEOUT = import.meta.env.VITE_API_TIMEOUT;

class AxiosAdapter implements HttpClient {
  private apiClient: AxiosInstance;

  constructor() {
    this.apiClient = axios.create({
      baseURL: API_URL,
      timeout: Number(API_TIMEOUT) || 15000,
      withCredentials: false,
    });

    this.apiClient.interceptors.request.use(
      (requestConfig) => {
        requestConfig.headers = new AxiosHeaders({
          'Content-Type': 'application/json',
          ...requestConfig.headers,
        });

        return requestConfig;
      },
      (error) => {
        console.error('❌ Erro no request interceptor:', error);
        return Promise.reject(error);
      }
    );

    this.apiClient.interceptors.response.use(
      (response) => {
        return response;
      },
      (error) => {
        console.error("❌ Axios Response Error:", {
          status: error.response?.status,
          data: error.response?.data,
          url: error.config?.url,
          message: error.message,
          code: error.code
        });

        return Promise.reject(error);
      }
    );
  }

  async request<ResponseSuccess>(config: IUseApiConfig): Promise<ResponseApi<ResponseSuccess>> {
    try {
      const version = config.version ?? 'v1';
      const requestConfig = {
        ...config,
        baseURL: `${API_URL}/${version}`,
        url: config.url
      };

      const response = await this.apiClient(requestConfig);

      return {
        sucesso: true,
        status: response.status,
        data: response.data
      };
    } catch (error: any) {
      console.error("❌ Erro na requisição AxiosAdapter:");

      if (axios.isAxiosError(error)) {
        console.error('🔍 Detalhes do erro Axios:');
        console.error('Mensagem:', error.message);
        console.error('Código:', error.code);

        if (error.response) {
          console.error('Status:', error.response.status);
          console.error('Dados do erro:', error.response.data);
          console.error('Headers:', error.response.headers);
        } else if (error.request) {
          console.error('❌ Nenhuma resposta recebida - Verifique:');
          console.error('1. Servidor está rodando?');
          console.error('2. URL está correta?');
          console.error('3. Problema de CORS?');
          console.error('4. Conexão com internet?');
        }
      } else {
        console.error('❌ Erro inesperado:', error);
      }

      return {
        sucesso: false,
        status: error.response?.status || 500,
        error: error.message,
        mensagem: error.message 
      } as unknown as ResponseApi<ResponseSuccess>;
    }
  }
}

export { AxiosAdapter };