import type { RegisterState } from "@/utils/enums";

export interface IUserSession {
  id: number;
  nome: string;
  email: string;
  token: string;
  refreshToken?: string;
  expiresIn?: number;
  estadoRegistro?: RegisterState;
  subscriptionPlan?: string;
  notas?: number;
  faturamento?: number;
  certificadoCadastrado?: boolean;
  empresaCadastrada?: boolean;
  userState?: number;
  fotoPerfilUrl?: string;
  assinaturaId?: number;
  customerId?: string;
}
