import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  type ColaboradorFormData,
  type DependenteFormData,
  type ProlaboreFormData,
  prolaboreFormSchema,
} from "@/components/pro-labore/alterar-dados-socio/prolabore-schema";
import type {
  ColaboradorFormDataDTO,
  DependenteFormDataDTO,
  SocioProlaboreDTO,
} from "@/DTO/pro-labore/alterar-socio/alterar";
import type { DependenteDTO, SociosProLaboreDTO } from "@/DTO/pro-labore/socios";
import { AlterarDadosSocioProlaboreService } from "@/services/api/pro-labore/AlterarDadosSocioProlaboreService";
import { SociosProLaboreService } from "@/services/api/pro-labore/SociosProLaboreService";
import { httpClientInstance } from "@/services/httpClientInstance";
import {
  type City,
  ListMunicipiosProlaboreService,
} from "@/services/register/ListMunicipiosProlaboreService";
import { SearchAddressService } from "@/services/register/searchAddressService";
import { useSessionStore } from "@/store/session";

export const useAlterarDadosSocios = () => {
  const navigate = useNavigate();
  const { subscriptionPlan } = useSessionStore();
  const [loadingCep, setLoadingCep] = useState<Record<number, boolean>>({});
  const [loadingCities, setLoadingCities] = useState<Record<number, boolean>>({});
  const [cities, setCities] = useState<Record<number, City[]>>({});
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const searchAddressService = new SearchAddressService(httpClientInstance);
  const listMunicipiosProlaboreService = new ListMunicipiosProlaboreService();
  const alterarDadosSocioProlaboreService = new AlterarDadosSocioProlaboreService(
    httpClientInstance,
  );
  const sociosProLaboreService = new SociosProLaboreService();
  const [initialData, setInitialData] = useState<ProlaboreFormData | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  const compareObjects = (obj1: unknown, obj2: unknown): boolean => {
    if (obj1 === obj2) return true;
    if (typeof obj1 !== typeof obj2) return false;

    if (typeof obj1 !== "object" || obj1 === null || obj2 === null) {
      return obj1 === obj2;
    }

    if (obj1 instanceof Date && obj2 instanceof Date) {
      return obj1.getTime() === obj2.getTime();
    }

    if (Array.isArray(obj1) && Array.isArray(obj2)) {
      if (obj1.length !== obj2.length) return false;
      for (let i = 0; i < obj1.length; i++) {
        if (!compareObjects(obj1[i], obj2[i])) return false;
      }
      return true;
    }

    if (typeof obj1 !== "object" || typeof obj2 !== "object" || obj1 === null || obj2 === null) {
      return false;
    }

    const keys1 = Object.keys(obj1 as Record<string, unknown>);
    const keys2 = Object.keys(obj2 as Record<string, unknown>);

    if (keys1.length !== keys2.length) return false;

    for (const key of keys1) {
      if (!keys2.includes(key)) return false;
      const value1 = (obj1 as Record<string, unknown>)[key];
      const value2 = (obj2 as Record<string, unknown>)[key];
      if (!compareObjects(value1, value2)) return false;
    }

    return true;
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    const subscription = form.watch((value) => {
      if (initialData) {
        const isFormDirty = !compareObjects(value, initialData);
        setIsDirty(isFormDirty);
      }
    });
    return () => subscription.unsubscribe();
  }, [initialData]);

  const canAddMoreSocios = (quantidade: number): boolean => {
    if (subscriptionPlan === "1" || subscriptionPlan === "2") {
      return quantidade <= 1;
    }
    return true;
  };

  const booleanToNumber = (value: boolean): number => (value ? 1 : 2);

  const stringToNumber = (value: string): number => {
    if (!value) return 0;
    const num = parseInt(value, 10);
    return Number.isNaN(num) ? 0 : num;
  };

  const sociosDTOToFormData = (socio: SociosProLaboreDTO): ColaboradorFormDataDTO => {
    let dependentesMapeados: DependenteFormDataDTO[] = [];
    if (socio.dependentes && socio.dependentes.length > 0) {
      dependentesMapeados = socio.dependentes.map((dependente: DependenteDTO) => ({
        id: dependente.id,
        nome: dependente.nome || "",
        cpf: dependente.cpf || "",
        dataNasc: dependente.dataNasc ? new Date(dependente.dataNasc) : new Date(),
        parentesco: dependente.parentesco || "",
        sexo: dependente.sexo || 0,
        estadoCivil: dependente.estadoCivil || 0,
        escolaridade: dependente.escolaridade || 0,
        formaControleIR: stringToNumber(dependente.formaControleIR),
        fumante: booleanToNumber(dependente.fumante),
        consomeAlcool: booleanToNumber(dependente.consomeAlcool),
      }));
    }

    const dataNasc = socio.dataNasc ? new Date(socio.dataNasc) : new Date();
    const dataAdmissao = socio.dataAdmissao ? new Date(socio.dataAdmissao) : new Date();

    const enderecoData = socio.endereco
      ? {
          cep: socio.endereco.cep || "",
          estado: socio.endereco.estado || "",
          cidade: socio.endereco.cidade || "",
          bairro: socio.endereco.bairro || "",
          logradouro: socio.endereco.logradouro || "",
          numero: socio.endereco.numero || "",
          tipoLogradouro: stringToNumber(socio.endereco.tipoLogradouro),
          complemento: socio.endereco.complemento || "",
        }
      : {
          cep: "",
          estado: "",
          cidade: "",
          bairro: "",
          logradouro: "",
          numero: "",
          tipoLogradouro: 0,
          complemento: "",
        };

    return {
      id: socio.id,
      codigoFuncPessoa: socio.codigoFuncPessoa || "",
      nome: socio.nome || "",
      cpf: socio.cpf || "",
      dataAdmissao,
      dataNasc,
      endereco: enderecoData,
      email: socio.email || "",
      telefone: socio.telefone || "",
      ufNasc: socio.ufNasc || "",
      cidadeNasc: socio.cidadeNasc || "",
      sexo: socio.sexo || 0,
      racaCor: socio.racaCor || 0,
      defFisica: booleanToNumber(socio.defFisica),
      defVisual: booleanToNumber(socio.defVisual),
      defAuditiva: booleanToNumber(socio.defAuditiva),
      defIntelectual: booleanToNumber(socio.defIntelectual),
      defPental: booleanToNumber(socio.defPental),
      defCota: booleanToNumber(socio.defCota),
      defReabilitado: booleanToNumber(socio.defReabilitado),
      estadoCivil: socio.estadoCivil || 0,
      escolaridade: socio.escolaridade || 0,
      tipoContrato: stringToNumber(socio.tipoContrato),
      optanteFGTS: booleanToNumber(socio.optanteFGTS),
      tipoVinculo: stringToNumber(socio.tipoVinculo),
      categoriaContrato: stringToNumber(socio.categoriaContrato),
      categoriaESocial: stringToNumber(socio.categoriaESocial),
      tipoSalario: stringToNumber(socio.tipoSalario),
      salario: socio.salario || 0,
      agenteNocivo: socio.agenteNocivo || "",
      jaExposto: stringToNumber(socio.jaExposto),
      nomeMae: socio.nomeMae || "",
      indicativoAdmissao: stringToNumber(socio.indicativoAdmissao),
      tipoAdmissao: stringToNumber(socio.tipoAdmissao),
      tipoRegimePrevidenciario: stringToNumber(socio.tipoRegimePrevidenciario),
      tipoRegimeTrabalhista: stringToNumber(socio.tipoRegimeTrabalhista),
      dependentes: dependentesMapeados,
    };
  };

  const getColaboradorDefaultValues = (): ColaboradorFormDataDTO => {
    return {
      id: 0,
      codigoFuncPessoa: "",
      nome: "",
      cpf: "",
      dataAdmissao: new Date(),
      dataNasc: new Date(),
      endereco: {
        cep: "",
        estado: "",
        cidade: "",
        bairro: "",
        logradouro: "",
        numero: "",
        tipoLogradouro: 0,
      },
      email: "",
      telefone: "",
      ufNasc: "",
      cidadeNasc: "",
      sexo: 0,
      racaCor: 0,
      defFisica: 2,
      defVisual: 2,
      defAuditiva: 2,
      defIntelectual: 2,
      defPental: 2,
      defCota: 2,
      defReabilitado: 2,
      estadoCivil: 0,
      escolaridade: 0,
      tipoContrato: 0,
      optanteFGTS: 2,
      tipoVinculo: 0,
      categoriaContrato: 0,
      categoriaESocial: 0,
      tipoSalario: 0,
      salario: 0,
      agenteNocivo: "",
      jaExposto: 2,
      nomeMae: "",
      indicativoAdmissao: 0,
      tipoAdmissao: 0,
      tipoRegimePrevidenciario: 0,
      tipoRegimeTrabalhista: 0,
      dependentes: [],
    };
  };

  const getDependenteDefaultValues = (): DependenteFormDataDTO => {
    return {
      id: 0,
      nome: "",
      cpf: "",
      dataNasc: new Date(),
      parentesco: "",
      sexo: 0,
      estadoCivil: 0,
      escolaridade: 0,
      formaControleIR: 0,
      fumante: 2,
      consomeAlcool: 2,
    };
  };

  const form = useForm<ProlaboreFormData>({
    resolver: zodResolver(prolaboreFormSchema),
    mode: "all",
    defaultValues: {
      quantidadeDeColaboradores: 1,
      socios: [getColaboradorDefaultValues()],
    },
  });

  const { fields: sociosFields, remove: removeSocio } = useFieldArray({
    control: form.control,
    name: "socios",
  });

  const mapApiDataToForm = (apiData: SociosProLaboreDTO[]) => {
    if (!Array.isArray(apiData) || apiData.length === 0) {
      return {
        quantidadeDeColaboradores: 1,
        socios: [getColaboradorDefaultValues()],
      };
    }

    const sociosMapeados: ColaboradorFormDataDTO[] = apiData.map(sociosDTOToFormData);

    return {
      quantidadeDeColaboradores: sociosMapeados.length,
      socios: sociosMapeados,
    };
  };

  const loadSociosData = async () => {
    try {
      setIsLoadingData(true);

      const response = await sociosProLaboreService.exec();

      if (response && Array.isArray(response)) {
        const formData = mapApiDataToForm(response);

        setInitialData(formData);
        form.reset(formData);
        setIsDirty(false);
        toast.success(`Dados de ${response.length} sócio(s) carregados com sucesso`);
      } else {
        form.reset({
          quantidadeDeColaboradores: 1,
          socios: [getColaboradorDefaultValues()],
        });
        toast.info("Nenhum sócio cadastrado. Você pode adicionar um novo sócio.");
      }
    } catch (error) {
      console.error("Erro ao carregar dados dos sócios:", error);
      form.reset({
        quantidadeDeColaboradores: 1,
        socios: [getColaboradorDefaultValues()],
      });
      toast.error("Erro ao carregar dados dos sócios.");
    } finally {
      setIsLoadingData(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    loadSociosData();
  }, []);

  const convertToSocioProlaboreDTO = (socio: ColaboradorFormData): SocioProlaboreDTO => {
    const limparCPF = (cpf: string): string => cpf.replace(/\D/g, "");
    const limparTelefone = (telefone: string): string => {
      const apenasNumeros = telefone.replace(/\D/g, "");
      if (apenasNumeros.startsWith("55")) {
        return apenasNumeros.substring(2);
      }
      return apenasNumeros;
    };

    const toBoolean = (value: number): boolean => value === 1;

    const dependentesMapeados = (socio.dependentes || []).map((dependente: DependenteFormData) => ({
      id: dependente.id || 0,
      nome: dependente.nome,
      dataNasc: dependente.dataNasc,
      parentesco: dependente.parentesco.toString(),
      cpf: limparCPF(dependente.cpf),
      sexo: dependente.sexo,
      estadoCivil: dependente.estadoCivil,
      escolaridade: dependente.escolaridade,
      formaControleIR: dependente.formaControleIR.toString(),
      fumante: toBoolean(dependente.fumante),
      consomeAlcool: toBoolean(dependente.consomeAlcool),
    }));

    return {
      id: socio.id || 0,
      codigoFuncPessoa: socio.codigoFuncPessoa || "",
      nome: socio.nome,
      cpf: limparCPF(socio.cpf),
      dataNasc: socio.dataNasc,
      dataAdmissao: socio.dataAdmissao,
      endereco: {
        cep: socio.endereco.cep,
        estado: socio.endereco.estado,
        cidade: socio.endereco.cidade,
        bairro: socio.endereco.bairro,
        logradouro: socio.endereco.logradouro,
        numero: socio.endereco.numero,
        complemento: socio.endereco.complemento || "",
        tipoLogradouro: socio.endereco.tipoLogradouro.toString(),
      },
      telefone: limparTelefone(socio.telefone),
      email: socio.email,
      ufNasc: socio.ufNasc,
      sexo: socio.sexo,
      racaCor: socio.racaCor,
      defFisica: toBoolean(socio.defFisica),
      defVisual: toBoolean(socio.defVisual),
      defAuditiva: toBoolean(socio.defAuditiva),
      defPental: toBoolean(socio.defPental),
      defIntelectual: toBoolean(socio.defIntelectual),
      defReabilitado: toBoolean(socio.defReabilitado),
      defCota: toBoolean(socio.defCota),
      estadoCivil: socio.estadoCivil,
      escolaridade: socio.escolaridade,
      salario: socio.salario,
      tipoSalario: socio.tipoSalario.toString(),
      agenteNocivo: socio.agenteNocivo,
      jaExposto: socio.jaExposto.toString(),
      nomeMae: socio.nomeMae,
      tipoRegimePrevidenciario: socio.tipoRegimePrevidenciario.toString(),
      tipoRegimeTrabalhista: socio.tipoRegimeTrabalhista.toString(),
      tipoAdmissao: socio.tipoAdmissao.toString(),
      tipoContrato: socio.tipoContrato.toString(),
      optanteFGTS: toBoolean(socio.optanteFGTS),
      tipoVinculo: socio.tipoVinculo.toString(),
      categoriaContrato: socio.categoriaContrato.toString(),
      categoriaESocial: socio.categoriaESocial.toString(),
      indicativoAdmissao: socio.indicativoAdmissao.toString(),
      cidadeNasc: socio.cidadeNasc,
      dependentes: dependentesMapeados.length > 0 ? dependentesMapeados : undefined,
    };
  };

  const onSubmit = form.handleSubmit(async (data) => {
    setIsSubmitting(true);

    if (!canAddMoreSocios(data.quantidadeDeColaboradores)) {
      setIsSubmitting(false);
      return;
    }

    try {
      const sociosParaEnviar: SocioProlaboreDTO[] = data.socios.map(convertToSocioProlaboreDTO);

      const response = await alterarDadosSocioProlaboreService.exec(sociosParaEnviar);

      if (response) {
        form.reset({
          quantidadeDeColaboradores: 1,
          socios: [getColaboradorDefaultValues()],
        });

        toast.success("Dados alterados com sucesso!");
        setIsDirty(false);
        navigate({ to: "/pro-labore/inicial" });
      }
    } catch (error) {
      console.error("Erro ao cadastrar sócios:", error);
      toast.error("Erro ao cadastrar sócios. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  });

  const handleSearchCep = async (cep: string, socioIndex: number) => {
    const numericCep = cep.replace(/[^0-9]/g, "");

    if (numericCep.length !== 8) return;

    setLoadingCep((prev) => ({ ...prev, [socioIndex]: true }));

    try {
      const res = await searchAddressService.exec(numericCep);

      if (res.bairro) {
        const { estado, cidade, bairro, logradouro } = res;
        form.setValue(`socios.${socioIndex}.endereco.estado`, estado, { shouldValidate: true });
        form.setValue(`socios.${socioIndex}.endereco.cidade`, cidade, { shouldValidate: true });
        form.setValue(`socios.${socioIndex}.endereco.bairro`, bairro, { shouldValidate: true });
        form.setValue(`socios.${socioIndex}.endereco.logradouro`, logradouro, {
          shouldValidate: true,
        });
        form.setValue(`socios.${socioIndex}.endereco.cep`, numericCep, { shouldValidate: true });

        toast.success("Endereço encontrado automaticamente");
      }
    } catch (error) {
      console.error("Erro ao buscar CEP:", error);
      toast.error("CEP não encontrado ou inválido");
    } finally {
      setLoadingCep((prev) => ({ ...prev, [socioIndex]: false }));
    }
  };

  const handleSearchCities = async (uf: string, socioIndex: number) => {
    setLoadingCities((prev) => ({ ...prev, [socioIndex]: true }));

    try {
      const res = await listMunicipiosProlaboreService.exec(uf);

      if (res.sucesso) {
        setCities((prev) => ({
          ...prev,
          [socioIndex]: res.cidades,
        }));
      } else {
        toast.error("Não foi possível carregar as cidades");
        setCities((prev) => ({
          ...prev,
          [socioIndex]: [],
        }));
      }
    } catch (error) {
      console.error("Erro ao buscar cidades:", error);
      toast.error("Erro ao buscar cidades");
      setCities((prev) => ({
        ...prev,
        [socioIndex]: [],
      }));
    } finally {
      setLoadingCities((prev) => ({ ...prev, [socioIndex]: false }));
    }
  };

  const getCityOptions = (socioIndex: number) => {
    const cityList = cities[socioIndex] || [];
    return cityList.map((city) => ({
      value: city.nome,
      label: city.nome,
    }));
  };

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length === 11) {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
    }
    if (numbers.length === 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
    }
    return numbers;
  };

  const formatCEP = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    return numbers.replace(/(\d{5})(\d{3})/, "$1-$2");
  };

  const formatCurrency = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    const number = parseFloat(numbers) / 100;
    return number.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const adicionarDependente = (socioIndex: number) => {
    const currentSocios = form.getValues().socios;
    const updatedSocios = [...currentSocios];

    const currentDependentes = updatedSocios[socioIndex].dependentes || [];

    updatedSocios[socioIndex] = {
      ...updatedSocios[socioIndex],
      dependentes: [...currentDependentes, getDependenteDefaultValues()],
    };

    form.setValue("socios", updatedSocios);
  };

  const removerDependente = (socioIndex: number, dependenteIndex: number) => {
    const currentSocios = form.getValues().socios;
    const updatedSocios = [...currentSocios];

    const currentDependentes = updatedSocios[socioIndex].dependentes || [];

    updatedSocios[socioIndex] = {
      ...updatedSocios[socioIndex],
      dependentes: currentDependentes.filter((_, index: number) => index !== dependenteIndex),
    };

    form.setValue("socios", updatedSocios, { shouldValidate: true });
  };

  const calcularIdade = (dataNascimento: Date): number => {
    const hoje = new Date();
    const anoNasc = dataNascimento.getFullYear();
    const mesNasc = dataNascimento.getMonth();
    const diaNasc = dataNascimento.getDate();

    const anoAtual = hoje.getFullYear();
    const mesAtual = hoje.getMonth();
    const diaAtual = hoje.getDate();

    let idade = anoAtual - anoNasc;

    if (mesAtual < mesNasc || (mesAtual === mesNasc && diaAtual < diaNasc)) {
      idade--;
    }

    return idade;
  };

  return {
    form,
    sociosFields,
    removeSocio,
    loadingCep,
    loadingCities,
    isLoadingData,
    isSubmitting,
    handleSearchCep,
    handleSearchCities,
    getCityOptions,
    formatCPF,
    formatPhone,
    formatCEP,
    formatCurrency,
    adicionarDependente,
    removerDependente,
    calcularIdade,
    onSubmit,
    subscriptionPlan,
    canAddMoreSocios,
    getColaboradorDefaultValues,
    getDependenteDefaultValues,
    cities,
    setCities,
    loadSociosData,
    isDirty,
  };
};
