/**
 * Contratos de Autenticação da API MyAccount
 * Baseado no OpenAPI specification: https://www.lybber.app.br/MyaccountApi/swagger/index.html
 */

// ================================
// INTERFACES DE AUTENTICAÇÃO
// ================================

/**
 * Request para login de usuário
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Response de autenticação após login ou refresh token
 */
export interface AuthResponse {
  token: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * Request para refresh do token de acesso
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

// ================================
// ENDPOINTS DE AUTENTICAÇÃO
// ================================

export const AUTH_ENDPOINTS = {
  LOGIN: "/api/Auth/login",
  LOGOUT: "/api/Auth/logout",
  REFRESH_TOKEN: "/api/Auth/refresh-token",
} as const;

// ================================
// TIPOS DE AUTENTICAÇÃO
// ================================

/**
 * Tipos de status de autenticação
 */
export type AuthStatus = "authenticated" | "unauthenticated" | "expired" | "refreshing" | "error";

/**
 * Tipos de erro de autenticação
 */
export type AuthError =
  | "invalid_credentials"
  | "token_expired"
  | "invalid_token"
  | "network_error"
  | "server_error";

// ================================
// HEADERS DE AUTENTICAÇÃO
// ================================

/**
 * Headers padrão para requisições autenticadas
 */
export interface AuthHeaders {
  Authorization: `Bearer ${string}`;
  "Content-Type": "application/json";
}

/**
 * Cria headers de autenticação com o token fornecido
 */
export function createAuthHeaders(token: string): AuthHeaders {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

// ================================
// UTILITÁRIOS DE AUTENTICAÇÃO
// ================================

/**
 * Verifica se o token está expirado baseado no expiresIn
 */
export function isTokenExpired(expiresIn: number, createdAt: Date = new Date()): boolean {
  const expirationTime = createdAt.getTime() + expiresIn * 1000;
  return Date.now() >= expirationTime;
}

/**
 * Calcula o tempo restante antes do token expirar (em segundos)
 */
export function getTokenRemainingTime(expiresIn: number, createdAt: Date = new Date()): number {
  const expirationTime = createdAt.getTime() + expiresIn * 1000;
  const remainingTime = Math.max(0, expirationTime - Date.now());
  return Math.floor(remainingTime / 1000);
}

/**
 * Verifica se é necessário renovar o token (critério de 5 minutos)
 */
export function shouldRefreshToken(expiresIn: number, createdAt: Date = new Date()): boolean {
  const remainingTime = getTokenRemainingTime(expiresIn, createdAt);
  return remainingTime <= 300; // 5 minutos em segundos
}

// ================================
// VALIDADORES
// ================================

/**
 * Valida o formato do email
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Valida se a senha atende aos critérios mínimos
 */
export function isValidPassword(password: string): boolean {
  // Mínimo 6 caracteres
  return password.length >= 6;
}

/**
 * Valida o request de login
 */
export function validateLoginRequest(data: LoginRequest): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.email || !data.email.trim()) {
    errors.push("Email é obrigatório");
  } else if (!isValidEmail(data.email)) {
    errors.push("Email inválido");
  }

  if (!data.password || !data.password.trim()) {
    errors.push("Senha é obrigatória");
  } else if (!isValidPassword(data.password)) {
    errors.push("Senha deve ter no mínimo 6 caracteres");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// ================================
// STORAGE UTILITIES
// ================================

/**
 * Chaves para armazenamento local dos dados de autenticação
 */
export const AUTH_STORAGE_KEYS = {
  TOKEN: "@auth_token",
  REFRESH_TOKEN: "@auth_refresh_token",
  USER_DATA: "@auth_user_data",
  EXPIRES_IN: "@auth_expires_in",
  CREATED_AT: "@auth_created_at",
} as const;

/**
 * Dados de autenticação para armazenamento
 */
export interface AuthStorageData {
  token: string;
  refreshToken: string;
  expiresIn: number;
  createdAt: string; // ISO string
}

// ================================
// API RESPONSE WRAPPER
// ================================

/**
 * Wrapper para responses da API de autenticação
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/**
 * Response específico para endpoints de autenticação
 */
export type AuthApiResponse = ApiResponse<AuthResponse>;
