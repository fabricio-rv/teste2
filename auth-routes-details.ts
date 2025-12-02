/**
 * Detalhes completos das rotas de Autenticação da API MyAccount
 * Baseado no OpenAPI specification: https://www.lybber.app.br/MyaccountApi/swagger/index.html
 */

// ================================
// DETALHES DAS ROTAS DE AUTENTICAÇÃO
// ================================

/**
 * Interface para detalhes completos de uma rota de API
 */
export interface RouteDetails {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  operationId: string;
  tags: string[];
  summary?: string;
  description?: string;
  parameters?: RouteParameter[];
  requestBody?: RequestBodyDetails;
  responses: Record<string, ResponseDetails>;
  requiresAuth?: boolean;
}

/**
 * Parâmetros de rota (path, query, header)
 */
export interface RouteParameter {
  name: string;
  in: "path" | "query" | "header" | "cookie";
  required: boolean;
  schema: {
    type: string;
    format?: string;
    minimum?: number;
    maximum?: number;
    pattern?: string;
  };
  description?: string;
}

/**
 * Detalhes do corpo da requisição
 */
export interface RequestBodyDetails {
  contentType: string;
  schema: {
    $ref?: string;
    type?: string;
    properties?: Record<string, unknown>;
    required?: string[];
  };
  required?: boolean;
}

/**
 * Detalhes da resposta
 */
export interface ResponseDetails {
  statusCode: string;
  description: string;
  contentType?: string;
  schema?: {
    $ref?: string;
    type?: string;
    items?: {
      $ref?: string;
      type?: string;
    };
    properties?: Record<string, unknown>;
  };
  examples?: Record<string, unknown>;
}

// ================================
// ROTAS DE AUTENTICAÇÃO
// ================================

/**
 * Rota: POST /api/Auth/login
 * Realiza autenticação do usuário
 */
export const LOGIN_ROUTE: RouteDetails = {
  method: "POST",
  path: "/api/Auth/login",
  operationId: "Login",
  tags: ["Auth"],
  summary: "Autentica usuário na aplicação",
  description: "Endpoint para realizar login com email e senha",
  requestBody: {
    contentType: "application/json",
    schema: {
      $ref: "#/components/schemas/LoginRequest",
    },
    required: true,
  },
  responses: {
    "200": {
      statusCode: "200",
      description: "Autenticação realizada com sucesso",
      contentType: "application/json",
      schema: {
        $ref: "#/components/schemas/AuthResponse",
      },
    },
    "400": {
      statusCode: "400",
      description: "Dados inválidos",
      contentType: "application/json",
      examples: {
        invalid_credentials: {
          error: "Credenciais inválidas",
          message: "Email ou senha incorretos",
        },
      },
    },
    "401": {
      statusCode: "401",
      description: "Não autorizado",
      contentType: "application/json",
      examples: {
        unauthorized: {
          error: "Unauthorized",
          message: "Credenciais inválidas ou usuário inativo",
        },
      },
    },
    "500": {
      statusCode: "500",
      description: "Erro interno do servidor",
      contentType: "application/json",
      examples: {
        server_error: {
          error: "Internal Server Error",
          message: "Erro ao processar autenticação",
        },
      },
    },
  },
  requiresAuth: false,
};

/**
 * Rota: POST /api/Auth/logout
 * Realiza logout do usuário
 */
export const LOGOUT_ROUTE: RouteDetails = {
  method: "POST",
  path: "/api/Auth/logout",
  operationId: "Logout",
  tags: ["Auth"],
  summary: "Realiza logout do usuário",
  description: "Endpoint para encerrar a sessão do usuário",
  responses: {
    "200": {
      statusCode: "200",
      description: "Logout realizado com sucesso",
    },
    "401": {
      statusCode: "401",
      description: "Não autorizado - token inválido ou expirado",
      contentType: "application/json",
      examples: {
        invalid_token: {
          error: "Unauthorized",
          message: "Token inválido ou expirado",
        },
      },
    },
    "500": {
      statusCode: "500",
      description: "Erro interno do servidor",
      contentType: "application/json",
    },
  },
  requiresAuth: true,
};

/**
 * Rota: POST /api/Auth/refresh-token
 * Renova o token de acesso
 */
export const REFRESH_TOKEN_ROUTE: RouteDetails = {
  method: "POST",
  path: "/api/Auth/refresh-token",
  operationId: "RefreshToken",
  tags: ["Auth"],
  summary: "Renova token de acesso",
  description: "Endpoint para gerar novo token a partir do refresh token",
  responses: {
    "200": {
      statusCode: "200",
      description: "Token renovado com sucesso",
      contentType: "application/json",
      schema: {
        $ref: "#/components/schemas/AuthResponse",
      },
    },
    "400": {
      statusCode: "400",
      description: "Refresh token inválido",
      contentType: "application/json",
      examples: {
        invalid_refresh_token: {
          error: "Invalid refresh token",
          message: "Refresh token inválido ou expirado",
        },
      },
    },
    "401": {
      statusCode: "401",
      description: "Refresh token não encontrado",
      contentType: "application/json",
      examples: {
        not_found: {
          error: "Unauthorized",
          message: "Refresh token não encontrado ou inválido",
        },
      },
    },
    "500": {
      statusCode: "500",
      description: "Erro interno do servidor",
      contentType: "application/json",
    },
  },
  requiresAuth: false,
};

// ================================
// COLEÇÃO DE ROTAS DE AUTENTICAÇÃO
// ================================

export const AUTH_ROUTES: RouteDetails[] = [LOGIN_ROUTE, LOGOUT_ROUTE, REFRESH_TOKEN_ROUTE];

// ================================
// UTILITÁRIOS DE ROTAS
// ================================

/**
 * Mapeamento de status HTTP para descrições
 */
export const HTTP_STATUS_DESCRIPTIONS = {
  "200": "Sucesso",
  "201": "Criado com sucesso",
  "400": "Requisição inválida",
  "401": "Não autorizado",
  "403": "Acesso negado",
  "404": "Não encontrado",
  "500": "Erro interno do servidor",
  "502": "Bad Gateway",
  "503": "Serviço indisponível",
} as const;

/**
 * Verifica se uma rota requer autenticação
 */
export function routeRequiresAuth(route: RouteDetails): boolean {
  return route.requiresAuth ?? false;
}

/**
 * Obtém os headers necessários para uma rota
 */
export function getRequiredHeaders(route: RouteDetails): Record<string, string> {
  const headers: Record<string, string> = {};

  if (route.requestBody?.contentType) {
    headers["Content-Type"] = route.requestBody.contentType;
  }

  return headers;
}

/**
 * Formata a URL completa da rota
 */
export function formatRouteUrl(baseUrl: string, route: RouteDetails): string {
  return `${baseUrl}${route.path}`;
}

/**
 * Verifica se o método HTTP é válido
 */
export function isValidHttpMethod(method: string): method is RouteDetails["method"] {
  return ["GET", "POST", "PUT", "DELETE"].includes(method);
}

// ================================
// VALIDADORES DE REQUEST
// ================================

/**
 * Validação específica para login
 */
export interface LoginRequestValidation {
  isValid: boolean;
  errors: {
    field: string;
    message: string;
  }[];
}

export function validateLoginRequest(data: unknown): LoginRequestValidation {
  const payload = data as Partial<LoginRequest>;
  const errors: { field: string; message: string }[] = [];

  if (!payload.email) {
    errors.push({ field: "email", message: "Email é obrigatório" });
  } else if (typeof payload.email !== "string" || !payload.email.includes("@")) {
    errors.push({ field: "email", message: "Email inválido" });
  }

  if (!payload.password) {
    errors.push({ field: "password", message: "Senha é obrigatória" });
  } else if (typeof payload.password !== "string" || payload.password.length < 6) {
    errors.push({ field: "password", message: "Senha deve ter no mínimo 6 caracteres" });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validação específica para refresh token
 */
export interface RefreshTokenValidation {
  isValid: boolean;
  errors: string[];
}

export function validateRefreshTokenRequest(data: unknown): RefreshTokenValidation {
  const payload = data as Partial<RefreshTokenRequest>;
  const errors: string[] = [];

  if (!payload.refreshToken) {
    errors.push("Refresh token é obrigatório");
  } else if (typeof payload.refreshToken !== "string" || payload.refreshToken.length < 10) {
    errors.push("Refresh token inválido");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// ================================
// ERROR HANDLING
// ================================

/**
 * Erros comuns de autenticação
 */
export const AUTH_ERROR_CODES = {
  INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
  TOKEN_EXPIRED: "TOKEN_EXPIRED",
  TOKEN_INVALID: "TOKEN_INVALID",
  REFRESH_TOKEN_INVALID: "REFRESH_TOKEN_INVALID",
  USER_INACTIVE: "USER_INACTIVE",
  NETWORK_ERROR: "NETWORK_ERROR",
  SERVER_ERROR: "SERVER_ERROR",
} as const;

/**
 * Mapeamento de códigos de erro para mensagens
 */
export const AUTH_ERROR_MESSAGES = {
  [AUTH_ERROR_CODES.INVALID_CREDENTIALS]: "Credenciais inválidas",
  [AUTH_ERROR_CODES.TOKEN_EXPIRED]: "Token expirado",
  [AUTH_ERROR_CODES.TOKEN_INVALID]: "Token inválido",
  [AUTH_ERROR_CODES.REFRESH_TOKEN_INVALID]: "Refresh token inválido",
  [AUTH_ERROR_CODES.USER_INACTIVE]: "Usuário inativo",
  [AUTH_ERROR_CODES.NETWORK_ERROR]: "Erro de conexão",
  [AUTH_ERROR_CODES.SERVER_ERROR]: "Erro no servidor",
} as const;

/**
 * Obtém mensagem de erro baseada no código
 */
export function getAuthErrorMessage(errorCode: string): string {
  return AUTH_ERROR_MESSAGES[errorCode as keyof typeof AUTH_ERROR_MESSAGES] || "Erro desconhecido";
}
