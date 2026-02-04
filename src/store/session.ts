import { create } from "zustand";
import type { IUserSession } from "@/types/session";

interface SessionState {
  session: IUserSession | null;
  token: string;
  setSession: (session: IUserSession | null) => void;
  setToken: (token: string) => void;
  clearSession: () => void;
  subscriptionPlan: string;
  setSubscriptionPlan: (plan: string | undefined) => void;
  municipioEmpresa: string;
  setMunicipioEmpresa: (municipio: string | undefined) => void;
  cpf: string;
  setCpf: (cpf: string | undefined) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  session: null,
  token: "",
  setSession: (session) => set({ session }),
  setToken: (token) => set({ token }),
  clearSession: () => set({ session: null, token: "" }),
  subscriptionPlan: "",
  setSubscriptionPlan: (plan) => set({ subscriptionPlan: plan || "" }),
  municipioEmpresa: "",
  setMunicipioEmpresa: (municipio) => set({ municipioEmpresa: municipio || "" }),
  cpf: "",
  setCpf: (cpf) => set({ cpf: cpf || "" }),
}));
