// import { zodResolver } from "@hookform/resolvers/zod";
// import { useNavigate } from "@tanstack/react-router";
// import { useEffect, useState } from "react";
// import { useFieldArray, useForm } from "react-hook-form";
// import { toast } from "sonner";
// import {
//   type ColaboradorFormData,
//   type DependenteFormData,
//   type ProlaboreFormData,
//   prolaboreFormSchema,
// } from "@/components/pro-labore/registrar-socio/prolabore-schema";
// import { CadastroSocioProlaboreService } from "@/services/api/pro-labore/CadastroSocioProlaboreService";
// import { httpClientInstance } from "@/services/httpClientInstance";
// import {
//   type City,
//   ListMunicipiosProlaboreService,
// } from "@/services/register/ListMunicipiosProlaboreService";
// import { SearchAddressService } from "@/services/register/searchAddressService";
// import { useSessionStore } from "@/store/session";

// const STORAGE_KEY = "prolabore_form_data";

// export const useRegistrarSocios = () => {
//   const navigate = useNavigate();
//   const { subscriptionPlan } = useSessionStore();
//   const [loadingCep, setLoadingCep] = useState<Record<number, boolean>>({});
//   const [loadingCities, setLoadingCities] = useState<Record<number, boolean>>({});
//   const [cities, setCities] = useState<Record<number, City[]>>({});
//   const [isLoadingData, setIsLoadingData] = useState(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const searchAddressService = new SearchAddressService(httpClientInstance);
//   const listMunicipiosProlaboreService = new ListMunicipiosProlaboreService();
//   const cadastroSocioProlaboreService = new CadastroSocioProlaboreService(httpClientInstance);

//   // const maximumDateBirth = useMemo(() => {
//   //   const date = new Date();
//   //   date.setFullYear(date.getFullYear() - 16);
//   //   return date;
//   // }, []);

//   const canAddMoreSocios = (quantidade: number): boolean => {
//     if (subscriptionPlan === "1" || subscriptionPlan === "2") {
//       return quantidade <= 1;
//     }
//     return true;
//   };

//   // Funções para criar valores padrão
//   const getColaboradorDefaultValues = (): ColaboradorFormData => {
//     return {
//       nome: "",
//       cpf: "",
//       dataAdmissao: new Date(),
//       dataNasc: new Date(),
//       endereco: {
//         cep: "",
//         estado: "",
//         cidade: "",
//         bairro: "",
//         logradouro: "",
//         numero: "",
//         tipoLogradouro: 0,
//       },
//       email: "",
//       telefone: "",
//       ufNasc: "",
//       cidadeNasc: "",
//       sexo: 0,
//       racaCor: 0,
//       defFisica: 2,
//       defVisual: 2,
//       defAuditiva: 2,
//       defIntelectual: 2,
//       defPental: 2,
//       defCota: 2,
//       defReabilitado: 2,
//       estadoCivil: 0,
//       escolaridade: 0,
//       tipoContrato: 0,
//       optanteFGTS: 2,
//       tipoVinculo: 0,
//       categoriaContrato: 0,
//       categoriaESocial: 0,
//       tipoSalario: 0,
//       salario: 0,
//       agenteNocivo: "",
//       jaExposto: 2,
//       nomeMae: "",
//       indicativoAdmissao: 0,
//       tipoAdmissao: 0,
//       tipoRegimePrevidenciario: 0,
//       tipoRegimeTrabalhista: 0,
//       dependentes: [],
//     };
//   };

//   const getDependenteDefaultValues = (): DependenteFormData => {
//     return {
//       nome: "",
//       cpf: "",
//       dataNasc: new Date(),
//       parentesco: "",
//       sexo: 0,
//       estadoCivil: 0,
//       escolaridade: 0,
//       formaControleIR: 0,
//       fumante: 2,
//       consomeAlcool: 2,
//     };
//   };

//   const form = useForm<ProlaboreFormData>({
//     resolver: zodResolver(prolaboreFormSchema),
//     mode: "all",
//     defaultValues: {
//       quantidadeDeColaboradores: 1,
//       socios: [getColaboradorDefaultValues()],
//     },
//   });

//   const { fields: sociosFields, remove: removeSocio } = useFieldArray({
//     control: form.control,
//     name: "socios",
//   });

//   useEffect(() => {
//     loadSavedData();
//   }, []);

//   useEffect(() => {
//     if (!isLoadingData) {
//       const interval = setInterval(() => {
//         const currentData = form.getValues();
//         saveData(currentData);
//       }, 5000);

//       return () => clearInterval(interval);
//     }
//   }, [isLoadingData, form]);

//   const loadSavedData = async () => {
//     try {
//       const savedData = localStorage.getItem(STORAGE_KEY);

//       if (savedData) {
//         const parsedData = JSON.parse(savedData);

//         if (parsedData.socios) {
//           parsedData.socios = parsedData.socios.map((socio: any) => ({
//             ...socio,
//             dataAdmissao: socio.dataAdmissao ? new Date(socio.dataAdmissao) : new Date(),
//             dataNasc: socio.dataNasc ? new Date(socio.dataNasc) : new Date(),
//             dependentes: socio.dependentes
//               ? socio.dependentes.map((dependente: any) => ({
//                   ...dependente,
//                   dataNasc: dependente.dataNasc ? new Date(dependente.dataNasc) : new Date(),
//                 }))
//               : [],
//           }));
//         }

//         form.reset(parsedData);
//       }

//       setIsLoadingData(false);
//       toast.success("Dados carregados automaticamente");
//     } catch (error) {
//       console.error("Erro ao carregar dados salvos:", error);
//       setIsLoadingData(false);
//       toast.error("Erro ao carregar dados salvos");
//     }
//   };

//   const saveData = async (data: ProlaboreFormData) => {
//     try {
//       localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
//     } catch (error) {
//       console.error("Erro ao salvar dados:", error);
//     }
//   };

//   const clearSavedData = async () => {
//     try {
//       localStorage.removeItem(STORAGE_KEY);
//       form.reset({
//         quantidadeDeColaboradores: 1,
//         socios: [getColaboradorDefaultValues()],
//       });
//       toast.success("Dados limpos com sucesso");
//     } catch (error) {
//       console.error("Erro ao limpar dados:", error);
//       toast.error("Erro ao limpar dados");
//     }
//   };

//   const handleSearchCep = async (cep: string, socioIndex: number) => {
//     const numericCep = cep.replace(/[^0-9]/g, "");

//     if (numericCep.length !== 8) return;

//     setLoadingCep((prev) => ({ ...prev, [socioIndex]: true }));

//     try {
//       const res = await searchAddressService.exec(numericCep);

//       if (res.bairro) {
//         const { estado, cidade, bairro, logradouro } = res;
//         form.setValue(`socios.${socioIndex}.endereco.estado`, estado, { shouldValidate: true });
//         form.setValue(`socios.${socioIndex}.endereco.cidade`, cidade, { shouldValidate: true });
//         form.setValue(`socios.${socioIndex}.endereco.bairro`, bairro, { shouldValidate: true });
//         form.setValue(`socios.${socioIndex}.endereco.logradouro`, logradouro, {
//           shouldValidate: true,
//         });
//         form.setValue(`socios.${socioIndex}.endereco.cep`, numericCep, { shouldValidate: true });

//         toast.success("Endereço encontrado automaticamente");
//       }
//     } catch (error) {
//       console.error("Erro ao buscar CEP:", error);
//       toast.error("CEP não encontrado ou inválido");
//     } finally {
//       setLoadingCep((prev) => ({ ...prev, [socioIndex]: false }));
//     }
//   };

//   const handleSearchCities = async (uf: string, socioIndex: number) => {
//     setLoadingCities((prev) => ({ ...prev, [socioIndex]: true }));

//     try {
//       const res = await listMunicipiosProlaboreService.exec(uf);

//       if (res.sucesso) {
//         setCities((prev) => ({
//           ...prev,
//           [socioIndex]: res.cidades,
//         }));
//       } else {
//         toast.error("Não foi possível carregar as cidades");
//         setCities((prev) => ({
//           ...prev,
//           [socioIndex]: [],
//         }));
//       }
//     } catch (error) {
//       console.error("Erro ao buscar cidades:", error);
//       toast.error("Erro ao buscar cidades");
//       setCities((prev) => ({
//         ...prev,
//         [socioIndex]: [],
//       }));
//     } finally {
//       setLoadingCities((prev) => ({ ...prev, [socioIndex]: false }));
//     }
//   };

//   const getCityOptions = (socioIndex: number) => {
//     const cityList = cities[socioIndex] || [];
//     return cityList.map((city) => ({
//       value: city.nome,
//       label: city.nome,
//     }));
//   };

//   const formatCPF = (value: string) => {
//     const numbers = value.replace(/\D/g, "");
//     return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
//   };

//   const formatPhone = (value: string) => {
//     const numbers = value.replace(/\D/g, "");
//     if (numbers.length === 11) {
//       return numbers.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
//     }
//     if (numbers.length === 10) {
//       return numbers.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
//     }
//     return numbers;
//   };

//   const formatCEP = (value: string) => {
//     const numbers = value.replace(/\D/g, "");
//     return numbers.replace(/(\d{5})(\d{3})/, "$1-$2");
//   };

//   const formatCurrency = (value: string) => {
//     const numbers = value.replace(/\D/g, "");
//     const number = parseFloat(numbers) / 100;
//     return number.toLocaleString("pt-BR", {
//       style: "currency",
//       currency: "BRL",
//     });
//   };

//   const adicionarDependente = (socioIndex: number) => {
//     const currentSocios = form.getValues().socios;
//     const updatedSocios = [...currentSocios];

//     const currentDependentes = updatedSocios[socioIndex].dependentes;

//     updatedSocios[socioIndex] = {
//       ...updatedSocios[socioIndex],
//       dependentes: [...currentDependentes, getDependenteDefaultValues()],
//     };

//     form.setValue("socios", updatedSocios);
//   };

//   const removerDependente = (socioIndex: number, dependenteIndex: number) => {
//     const currentSocios = form.getValues().socios;
//     const updatedSocios = [...currentSocios];

//     const currentDependentes = updatedSocios[socioIndex].dependentes;

//     updatedSocios[socioIndex] = {
//       ...updatedSocios[socioIndex],
//       dependentes: currentDependentes.filter((_, index: number) => index !== dependenteIndex),
//     };

//     form.setValue("socios", updatedSocios, { shouldValidate: true });
//   };

//   const calcularIdade = (dataNascimento: Date): number => {
//     const hoje = new Date();
//     const anoNasc = dataNascimento.getFullYear();
//     const mesNasc = dataNascimento.getMonth();
//     const diaNasc = dataNascimento.getDate();

//     const anoAtual = hoje.getFullYear();
//     const mesAtual = hoje.getMonth();
//     const diaAtual = hoje.getDate();

//     let idade = anoAtual - anoNasc;

//     if (mesAtual < mesNasc || (mesAtual === mesNasc && diaAtual < diaNasc)) {
//       idade--;
//     }

//     return idade;
//   };

//   const onSubmit = form.handleSubmit(async (data) => {
//     setIsSubmitting(true);

//     if (!canAddMoreSocios(data.quantidadeDeColaboradores)) {
//       setIsSubmitting(false);
//       return;
//     }

//     try {
//       const sociosMapeados = data.socios.map((socio: ColaboradorFormData) => {
//         const limparCPF = (cpf: string): string => cpf.replace(/\D/g, "");
//         const limparTelefone = (telefone: string): string => {
//           const apenasNumeros = telefone.replace(/\D/g, "");
//           if (apenasNumeros.startsWith("55")) {
//             return apenasNumeros.substring(2);
//           }
//           return apenasNumeros;
//         };
//         const toBoolean = (value: number): boolean => value === 1;

//         const dependentesMapeados = socio.dependentes.map((dependente: DependenteFormData) => ({
//           nome: dependente.nome,
//           dataNasc: dependente.dataNasc,
//           parentesco: dependente.parentesco.toString(),
//           cpf: limparCPF(dependente.cpf),
//           sexo: dependente.sexo,
//           estadoCivil: dependente.estadoCivil,
//           escolaridade: dependente.escolaridade,
//           formaControleIR: dependente.formaControleIR.toString(),
//           fumante: toBoolean(dependente.fumante),
//           consomeAlcool: toBoolean(dependente.consomeAlcool),
//         }));

//         return {
//           nome: socio.nome,
//           cpf: limparCPF(socio.cpf),
//           dataNasc: socio.dataNasc,
//           dataAdmissao: socio.dataAdmissao,
//           endereco: {
//             cep: socio.endereco.cep,
//             estado: socio.endereco.estado,
//             cidade: socio.endereco.cidade,
//             bairro: socio.endereco.bairro,
//             logradouro: socio.endereco.logradouro,
//             numero: socio.endereco.numero,
//             complemento: socio.endereco.complemento || "",
//             tipoLogradouro: socio.endereco.tipoLogradouro.toString(),
//           },
//           telefone: limparTelefone(socio.telefone),
//           email: socio.email,
//           ufNasc: socio.ufNasc,
//           cidadeNasc: socio.cidadeNasc,
//           sexo: socio.sexo,
//           racaCor: socio.racaCor,
//           defFisica: toBoolean(socio.defFisica),
//           defVisual: toBoolean(socio.defVisual),
//           defAuditiva: toBoolean(socio.defAuditiva),
//           defPental: toBoolean(socio.defPental),
//           defIntelectual: toBoolean(socio.defIntelectual),
//           defReabilitado: toBoolean(socio.defReabilitado),
//           defCota: toBoolean(socio.defCota),
//           estadoCivil: socio.estadoCivil,
//           escolaridade: socio.escolaridade,
//           salario: socio.salario,
//           tipoSalario: socio.tipoSalario.toString(),
//           agenteNocivo: socio.agenteNocivo,
//           jaExposto: socio.jaExposto.toString(),
//           nomeMae: socio.nomeMae,
//           tipoRegimePrevidenciario: socio.tipoRegimePrevidenciario.toString(),
//           tipoRegimeTrabalhista: socio.tipoRegimeTrabalhista.toString(),
//           tipoAdmissao: socio.tipoAdmissao.toString(),
//           tipoContrato: socio.tipoContrato.toString(),
//           optanteFGTS: toBoolean(socio.optanteFGTS),
//           tipoVinculo: socio.tipoVinculo.toString(),
//           categoriaContrato: socio.categoriaContrato.toString(),
//           categoriaESocial: socio.categoriaESocial.toString(),
//           indicativoAdmissao: socio.indicativoAdmissao.toString(),
//           dependentes: dependentesMapeados,
//         };
//       });

//       const dadosParaEnviar = sociosMapeados;

//       const response = await cadastroSocioProlaboreService.exec(dadosParaEnviar);

//       console.log("respota do cadastro do socio", response);
//       if (response.success || response.sucesso) {
//         localStorage.removeItem(STORAGE_KEY);
//         form.reset({
//           quantidadeDeColaboradores: 1,
//           socios: [getColaboradorDefaultValues()],
//         });

//         toast.success("Sócios cadastrados com sucesso!");
//         navigate({ to: "/pro-labore/inicial" });
//       }
//     } catch (error) {
//       console.error("Erro ao cadastrar sócios:", error);
//       toast.error("Erro ao cadastrar sócios. Tente novamente.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   });

//   return {
//     form,
//     sociosFields,
//     removeSocio,
//     loadingCep,
//     loadingCities,
//     isLoadingData,
//     isSubmitting,
//     clearSavedData,
//     handleSearchCep,
//     handleSearchCities,
//     getCityOptions,
//     formatCPF,
//     formatPhone,
//     formatCEP,
//     formatCurrency,
//     adicionarDependente,
//     removerDependente,
//     calcularIdade,
//     onSubmit,
//     subscriptionPlan,
//     canAddMoreSocios,
//     getColaboradorDefaultValues,
//     getDependenteDefaultValues,
//     cities,
//     setCities,
//   };
// };
