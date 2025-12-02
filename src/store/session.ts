import { create } from "zustand";
import type { IUserSession } from "@/types/session";

interface SessionState {
  session: IUserSession | null;
  token: string;
  setSession: (session: IUserSession | null) => void;
  setToken: (token: string) => void;
  clearSession: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  session: null,
  token: "",
  setSession: (session) => set({ session }),
  setToken: (token) => set({ token }),
  clearSession: () => set({ session: null, token: "" }),
}));
