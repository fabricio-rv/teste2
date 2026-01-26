export interface IUseApiConfig {
  method?: "get" | "post" | "put" | "patch" | "delete";
  version?: string;
  baseURL?: string;
  url?: string;
  params?: Record<string, unknown>;
  data?: Record<string, unknown> | string | number | boolean | unknown[];
  headers?: Record<string, string>;
  responseType?: string;
}

type ResponseSuccess<data> = {
  sucesso: true;
  status: number;
  data: data;
};

type ResponseError = {
  status: number;
  mensagem: string;
  sucesso: false;
};

export type ResponseApi<dataSuccess> = ResponseSuccess<dataSuccess> | ResponseError;

export interface HttpClient {
  request<ResponseSuccess>(config: IUseApiConfig): Promise<ResponseApi<ResponseSuccess>>;
}
