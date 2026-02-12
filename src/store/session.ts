import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { IUserSession } from "@/types/session";

interface SessionState {
  session: IUserSession | null;
  token: string;
  refreshToken: string;
  setSession: (session: IUserSession | null) => void;
  setToken: (token: string) => void;
  setRefreshToken: (token: string) => void;
  clearSession: () => void;
  subscriptionPlan: string;
  setSubscriptionPlan: (plan: string | undefined) => void;
  municipioEmpresa: string;
  setMunicipioEmpresa: (municipio: string | undefined) => void;
  cpf: string;
  setCpf: (cpf: string | undefined) => void;
  isAuthenticated: () => boolean;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      session: null,
      token: "",
      refreshToken: "",

      setSession: (session) => {
        set({ session });
        if (session) {
          localStorage.setItem("userSession", JSON.stringify(session));
        } else {
          localStorage.removeItem("userSession");
        }
      },

      setToken: (token) => {
        set({ token });
        if (token) {
          localStorage.setItem("token", token);
        } else {
          localStorage.removeItem("token");
        }
      },

      setRefreshToken: (refreshToken) => {
        set({ refreshToken });
        if (refreshToken) {
          localStorage.setItem("refreshToken", refreshToken);
        } else {
          localStorage.removeItem("refreshToken");
        }
      },

      clearSession: () => {
        set({
          session: null,
          token: "",
          refreshToken: "",
          subscriptionPlan: "",
          municipioEmpresa: "",
          cpf: "",
        });
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("userSession");
        localStorage.removeItem("session-storage");
      },

      subscriptionPlan: "",
      setSubscriptionPlan: (plan) => set({ subscriptionPlan: plan || "" }),

      municipioEmpresa: "",
      setMunicipioEmpresa: (municipio) => set({ municipioEmpresa: municipio || "" }),

      cpf: "",
      setCpf: (cpf) => set({ cpf: cpf || "" }),

      isAuthenticated: () => {
        const token = get().token || localStorage.getItem("token");
        return !!token;
      },
    }),
    {
      name: "session-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        session: state.session,
        token: state.token,
        refreshToken: state.refreshToken,
        subscriptionPlan: state.subscriptionPlan,
        municipioEmpresa: state.municipioEmpresa,
        cpf: state.cpf,
      }),
    },
  ),
);

export const useAuth = () => {
  const isAuthenticated = useSessionStore((state) => state.isAuthenticated());
  const token = useSessionStore((state) => state.token);
  const session = useSessionStore((state) => state.session);

  return {
    isAuthenticated,
    token,
    session,
  };
};
