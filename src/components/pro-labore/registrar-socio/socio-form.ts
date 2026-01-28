// import type { Control, FieldErrors, UseFormSetValue, UseFormWatch } from "react-hook-form";
// import type {
//   ColaboradorFormData,
//   ProlaboreFormData,
// } from "@/DTO/pro-labore/registrar-socio/registrar";

// export interface SocioFormProps {
//   socioIndex: number;
//   control: Control<{
//     quantidadeDeColaboradores: number;
//     socios: ColaboradorFormData[];
//   }>;
//   watch: UseFormWatch<ProlaboreFormData>;
//   setValue: UseFormSetValue<ProlaboreFormData>;
//   errors: FieldErrors<ProlaboreFormData>;
//   loadingCep: Record<number, boolean>;
//   loadingCities: Record<number, boolean>;
//   onRemove: () => void;
//   onSearchCep: (cep: string, index: number) => void;
//   onSearchCities: (uf: string, index: number) => void;
//   getCityOptions: (index: number) => Array<{ value: string; label: string }>;
//   formatCPF: (value: string) => string;
//   formatPhone: (value: string) => string;
//   formatCEP: (value: string) => string;
//   formatCurrency: (value: string) => string;
//   adicionarDependente: (index: number) => void;
//   removerDependente: (socioIndex: number, dependenteIndex: number) => void;
//   calcularIdade: (dataNascimento: Date) => number;
//   isFirstSocio: boolean;
// }

// export interface SectionTitleProps {
//   title: string;
// }
