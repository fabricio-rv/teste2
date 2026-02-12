import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { VerificacaoEmailCadastradoDTO } from "@/services/api/register/VerificacaoEmailCadastradoService";

type Endereco = {
  cep: string;
  estado: string;
  cidade: string;
  bairro: string;
  logradouro: string;
  numero: string;
  complemento?: string;
};

type Plano = {
  priceStripeId: string;
  planoId: number;
  priceId: number;
  nome: string;
  preco: number;
};

type RegisterStore = {
  fullName: string;
  phoneNumber: string;
  email: string;
  cpf: string;
  endereco: Endereco;
  atividadeRegistro: string;
  senha: string;
  plano: Plano;
  tipo_pagamento: string;
  dadosVerificacaoEmail: VerificacaoEmailCadastradoDTO | null;
  customer: string;

  setFullName: (text: string) => void;
  setPhoneNumber: (text: string) => void;
  setEmail: (text: string) => void;
  setCPF: (text: string) => void;
  setEndereco: (endereco: Partial<RegisterStore["endereco"]>) => void;
  setAtividadeRegistro: (text: string) => void;
  setSenha: (senha: string) => void;
  setPlano: (plano: Partial<Plano>) => void;
  setTipoPagamentoCartao: () => void;
  setCustomer: (text: string) => void;
  // Adicione estas actions para manipular os dados de verificação
  setDadosVerificacaoEmail: (dados: VerificacaoEmailCadastradoDTO) => void;
  clearDadosVerificacaoEmail: () => void;

  reset: () => void;
  getDadosCompletos: () => DadosRegistro;
  clearStore: () => void;
};

const initialState: Omit<
  RegisterStore,
  | "setFullName"
  | "setPhoneNumber"
  | "setEmail"
  | "setCPF"
  | "setEndereco"
  | "setAtividadeRegistro"
  | "setPlano"
  | "setTipoPagamentoCartao"
  | "setSenha"
  | "setDadosVerificacaoEmail"
  | "clearDadosVerificacaoEmail"
  | "reset"
  | "getDadosCompletos"
  | "clearStore"
  | "setCustomer"
> = {
  fullName: "",
  phoneNumber: "",
  email: "",
  cpf: "",
  endereco: {
    cep: "",
    estado: "",
    cidade: "",
    bairro: "",
    logradouro: "",
    numero: "",
  },
  atividadeRegistro: "",
  plano: {
    priceStripeId: "",
    planoId: 0,
    priceId: 0,
    nome: "",
    preco: 0,
  },
  tipo_pagamento: "",
  senha: "",
  // Inicialize como null
  dadosVerificacaoEmail: null,
  customer: "",
};

type DadosRegistro = {
  fullName: string;
  phoneNumber: string;
  email: string;
  cpf: string;
  endereco: Endereco;
  atividadeRegistro: string;
  senha: string;
  plano: Plano;
  tipo_pagamento: string;
  dadosVerificacaoEmail: VerificacaoEmailCadastradoDTO | null;
  customer: string;
};

const webStorage = {
  getItem: (name: string): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(name);
  },
  setItem: (name: string, value: string): void => {
    if (typeof window === "undefined") return;
    localStorage.setItem(name, value);
  },
  removeItem: (name: string): void => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(name);
  },
};

const useRegisterStore = create<RegisterStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setFullName: (text) => set({ fullName: text }),
      setPhoneNumber: (text) => set({ phoneNumber: text }),
      setEmail: (text) => set({ email: text }),
      setCPF: (text) => {
        const cpfLimpo = text.replace(/\D/g, "");
        set({ cpf: cpfLimpo });
      },
      setEndereco: (endereco) => set((state) => ({ endereco: { ...state.endereco, ...endereco } })),
      setAtividadeRegistro: (text) => set({ atividadeRegistro: text }),
      setSenha: (senha) => set({ senha }),
      setPlano: (plano) => set((state) => ({ plano: { ...state.plano, ...plano } })),
      setTipoPagamentoCartao: () => set({ tipo_pagamento: "Cartao" }),
      setCustomer: (text) => set({ customer: text }),
      // Ações para os dados de verificação
      setDadosVerificacaoEmail: (dados) => set({ dadosVerificacaoEmail: dados }),
      clearDadosVerificacaoEmail: () => set({ dadosVerificacaoEmail: null }),

      reset: () => set(initialState),

      getDadosCompletos: () => {
        const state = get();
        return {
          fullName: state.fullName,
          phoneNumber: state.phoneNumber,
          email: state.email,
          cpf: state.cpf,
          endereco: state.endereco,
          atividadeRegistro: state.atividadeRegistro,
          plano: state.plano,
          tipo_pagamento: state.tipo_pagamento,
          senha: state.senha,
          dadosVerificacaoEmail: state.dadosVerificacaoEmail,
          customer: state.customer,
        };
      },

      clearStore: () => set(initialState),
    }),
    {
      name: "register-storage",
      storage: createJSONStorage(() => webStorage),
    },
  ),
);

export default useRegisterStore;
