import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { prolaboreFormSchema } from "@/components/pro-labore/registrar-socio/prolabore-schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import type {
  ColaboradorFormData,
  DependenteFormData,
  SocioProlaboreDTO,
} from "@/DTO/pro-labore/registrar-socio/registrar";
import { CadastroSocioProlaboreService } from "@/services/api/pro-labore/CadastroSocioProlaboreService";
import { httpClientInstance } from "@/services/httpClientInstance";
import {
  type City,
  ListMunicipiosProlaboreService,
} from "@/services/register/ListMunicipiosProlaboreService";
import { SearchAddressService } from "@/services/register/searchAddressService";
import { useSessionStore } from "@/store/session";
import Checkbox from "@/utils/checkbox";
import * as U from "@/utils/consts";

const STORAGE_KEY = "prolabore_form_data";

export default function RegistrarSociosPage() {
  const navigate = useNavigate();
  const { subscriptionPlan } = useSessionStore();
  const [loadingCep, setLoadingCep] = useState<Record<number, boolean>>({});
  const [loadingCities, setLoadingCities] = useState<Record<number, boolean>>({});
  const [cities, setCities] = useState<Record<number, City[]>>({});
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // const [showLimitModal, setShowLimitModal] = useState(false);
  const searchAddressService = new SearchAddressService(httpClientInstance);
  const listMunicipiosProlaboreService = new ListMunicipiosProlaboreService();
  const cadastroSocioProlaboreService = new CadastroSocioProlaboreService(httpClientInstance);
  const maximumDateBirth = useMemo(() => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 16);
    return date;
  }, []);

  const canAddMoreSocios = (quantidade: number): boolean => {
    if (subscriptionPlan === "1" || subscriptionPlan === "2") {
      return quantidade <= 1;
    }
    return true;
  };

  const getDependenteDefaultValues = (): DependenteFormData => ({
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
  });

  const getColaboradorDefaultValues = (): ColaboradorFormData => ({
    nome: "",
    cpf: "",
    dataAdmissao: new Date(),
    dataNasc: maximumDateBirth,
    endereco: {
      cep: "",
      estado: "",
      cidade: "",
      bairro: "",
      logradouro: "",
      numero: "",
      complemento: "",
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
    tipoAdmissao: 1,
    tipoRegimePrevidenciario: 0,
    tipoRegimeTrabalhista: 0,
    dependentes: [],
  });

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    getValues,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(prolaboreFormSchema),
    mode: "all",
    defaultValues: {
      quantidadeDeColaboradores: 1,
      socios: [getColaboradorDefaultValues()],
    },
  });

  const { fields: sociosFields, remove: removeSocio } = useFieldArray({
    control,
    name: "socios",
  });

  // const quantidadeSocios = watch("quantidadeDeColaboradores");
  const socios = watch("socios");

  useEffect(() => {
    loadSavedData();
  }, []);

  useEffect(() => {
    if (!isLoadingData) {
      const interval = setInterval(() => {
        const currentData = getValues();
        saveData(currentData);
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [isLoadingData, getValues]);

  const loadSavedData = async () => {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);

      if (savedData) {
        const parsedData = JSON.parse(savedData);

        if (parsedData.socios) {
          parsedData.socios = parsedData.socios.map((socio: any) => ({
            ...socio,
            dataAdmissao: socio.dataAdmissao ? new Date(socio.dataAdmissao) : new Date(),
            dataNasc: socio.dataNasc ? new Date(socio.dataNasc) : new Date(),
            dependentes: socio.dependentes
              ? socio.dependentes.map((dependente: any) => ({
                  ...dependente,
                  dataNasc: dependente.dataNasc ? new Date(dependente.dataNasc) : new Date(),
                }))
              : [],
          }));
        }

        reset(parsedData);
      }

      setIsLoadingData(false);
      toast.success("Dados carregados automaticamente");
    } catch (error) {
      console.error("Erro ao carregar dados salvos:", error);
      setIsLoadingData(false);
      toast.error("Erro ao carregar dados salvos");
    }
  };

  const saveData = async (data: any) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("Erro ao salvar dados:", error);
    }
  };

  const clearSavedData = async () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      reset({
        quantidadeDeColaboradores: 1,
        socios: [getColaboradorDefaultValues()],
      });
      toast.success("Dados limpos com sucesso");
    } catch (error) {
      console.error("Erro ao limpar dados:", error);
      toast.error("Erro ao limpar dados");
    }
  };

  const handleSearchCep = async (cep: string, socioIndex: number) => {
    console.log("aqui mostrando");
    const numericCep = cep.replace(/[^0-9]/g, "");

    if (numericCep.length !== 8) return;

    setLoadingCep((prev) => ({ ...prev, [socioIndex]: true }));
    console.log("cep", numericCep);

    try {
      const res = await searchAddressService.exec(numericCep);

      if (res.bairro) {
        const { estado, cidade, bairro, logradouro } = res;
        console.log("res cep", res);
        setValue(`socios.${socioIndex}.endereco.estado`, estado, { shouldValidate: true });
        setValue(`socios.${socioIndex}.endereco.cidade`, cidade, { shouldValidate: true });
        setValue(`socios.${socioIndex}.endereco.bairro`, bairro, { shouldValidate: true });
        setValue(`socios.${socioIndex}.endereco.logradouro`, logradouro, { shouldValidate: true });
        setValue(`socios.${socioIndex}.endereco.cep`, numericCep, { shouldValidate: true });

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
    const currentSocios = getValues().socios;
    const updatedSocios = [...currentSocios];

    // Garante que dependentes seja um array
    const currentDependentes = updatedSocios[socioIndex].dependentes || [];

    updatedSocios[socioIndex] = {
      ...updatedSocios[socioIndex],
      dependentes: [...currentDependentes, getDependenteDefaultValues()],
    };

    setValue("socios", updatedSocios);
  };

  const removerDependente = (socioIndex: number, dependenteIndex: number) => {
    const currentSocios = getValues().socios;
    const updatedSocios = [...currentSocios];

    // Use o operador de coalescência para garantir um array
    const currentDependentes = updatedSocios[socioIndex].dependentes || [];

    updatedSocios[socioIndex] = {
      ...updatedSocios[socioIndex],
      dependentes: currentDependentes.filter((_, index) => index !== dependenteIndex),
    };

    setValue("socios", updatedSocios, { shouldValidate: true });
  };

  // const formatarDataComHora = (data: Date): string => {
  //   if (!data) return "";

  //   const ano = data.getFullYear();
  //   const mes = String(data.getMonth() + 1).padStart(2, "0");
  //   const dia = String(data.getDate()).padStart(2, "0");
  //   const horas = String(data.getHours()).padStart(2, "0");
  //   const minutos = String(data.getMinutes()).padStart(2, "0");
  //   const segundos = String(data.getSeconds()).padStart(2, "0");
  //   const milissegundos = String(data.getMilliseconds()).padStart(3, "0");

  //   return `${ano}-${mes}-${dia} ${horas}:${minutos}:${segundos}.${milissegundos}`;
  // };

  const onSubmit = handleSubmit(async (data) => {
    console.log("passando no submit");
    setIsSubmitting(true);

    if (!canAddMoreSocios(data.quantidadeDeColaboradores)) {
      // setShowLimitModal(true);
      setIsSubmitting(false);
      return;
    }

    try {
      const sociosMapeados = data.socios.map((socio) => {
        const limparCPF = (cpf: string): string => cpf.replace(/\D/g, "");
        const limparTelefone = (telefone: string): string => {
          const apenasNumeros = telefone.replace(/\D/g, "");
          if (apenasNumeros.startsWith("55")) {
            return apenasNumeros.substring(2);
          }
          return apenasNumeros;
        };
        const toBoolean = (value: number): boolean => value === 1;

        const dependentesMapeados = socio.dependentes.map((dependente) => ({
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
          cidadeNasc: socio.cidadeNasc,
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
          dependentes: dependentesMapeados,
        };
      });

      const dadosParaEnviar: SocioProlaboreDTO[] = sociosMapeados;

      console.log("dadosParaEnviar", dadosParaEnviar);
      const response = await cadastroSocioProlaboreService.exec(dadosParaEnviar);

      if (response.success || response.sucesso) {
        localStorage.removeItem(STORAGE_KEY);
        reset({
          quantidadeDeColaboradores: 1,
          socios: [getColaboradorDefaultValues()],
        });

        toast.success("Sócios cadastrados com sucesso!");
        navigate({ to: "/pro-labore/inicial" });
      }
    } catch (error) {
      console.error("Erro ao cadastrar sócios:", error);
      toast.error("Erro ao cadastrar sócios. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  });

  const quantidadeOptions = [
    { value: 1, label: "1" },
    ...(subscriptionPlan === "1" || subscriptionPlan === "2"
      ? []
      : [2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => ({
          value,
          label: value.toString(),
        }))),
  ];

  const renderSectionTitle = (title: string) => (
    <div className="mb-4">
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <Separator className="mt-2" />
    </div>
  );

  if (isLoadingData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Carregando dados salvos...</p>
        </div>
      </div>
    );
  }

  const calcularIdade = (dataNascimento: Date): number => {
    const hoje = new Date();
    const anoNasc = dataNascimento.getFullYear();
    const mesNasc = dataNascimento.getMonth();
    const diaNasc = dataNascimento.getDate();

    const anoAtual = hoje.getFullYear();
    const mesAtual = hoje.getMonth();
    const diaAtual = hoje.getDate();

    let idade = anoAtual - anoNasc;

    // Ajustar se ainda não fez aniversário este ano
    if (mesAtual < mesNasc || (mesAtual === mesNasc && diaAtual < diaNasc)) {
      idade--;
    }

    return idade;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            onClick={() => navigate({ to: "/pro-labore/inicial" })}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para Pró-Labore
          </Button>

          <div className="flex gap-2">
            <Button variant="outline" onClick={clearSavedData} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Limpar Dados
            </Button>
          </div>
        </header>

        {/* Main Card */}
        <form onSubmit={onSubmit}>
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-3xl font-bold">Registrar Sócio(s)</CardTitle>
                  <CardDescription>
                    Cadastre os sócios e suas participações na empresa
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-8">
              {/* Quantidade de Sócios */}
              <div className="space-y-4">
                <Label htmlFor="quantidade-socios">Quantidade de sócios:</Label>
                <Controller
                  control={control}
                  name="quantidadeDeColaboradores"
                  render={({ field }) => (
                    <Select
                      value={field.value?.toString()}
                      onValueChange={(value) => {
                        const numValue = parseInt(value);
                        field.onChange(numValue);

                        if (!canAddMoreSocios(numValue)) {
                          // setShowLimitModal(true);
                          return;
                        }

                        const currentSocios = getValues().socios;
                        const newSocios = Array(numValue)
                          .fill(null)
                          .map((_, i) => currentSocios[i] || getColaboradorDefaultValues());
                        setValue("socios", newSocios);
                      }}
                    >
                      <SelectTrigger id="quantidade-socios" className="w-full ">
                        <SelectValue placeholder="Selecione a quantidade" />
                      </SelectTrigger>
                      <SelectContent>
                        {quantidadeOptions.map((option) => (
                          <SelectItem
                            key={option.value}
                            value={option.value.toString()}
                            className="hover:bg-green-100 focus:bg-green-100"
                          >
                            {option.label} sócio(s)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.quantidadeDeColaboradores && (
                  <p className="text-sm text-destructive">
                    {errors.quantidadeDeColaboradores.message}
                  </p>
                )}
              </div>

              <Separator />

              {/* Lista de Sócios */}
              <div className="space-y-8">
                {sociosFields.map((field, socioIndex) => (
                  <Card key={field.id} className="border-2">
                    <CardHeader className="bg-secondary/10">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="success">Sócio {socioIndex + 1}</Badge>
                          {socioIndex === 0 && (
                            <div className="rounded-lg border-amber-500 bg-amber-50 border p-3 flex items-start gap-2">
                              <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                              <p className="text-amber-700 text-sm">
                                Todos os dados para o Sócio 1 devem ser do diretor
                              </p>
                            </div>
                          )}
                        </div>
                        {sociosFields.length > 1 && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => removeSocio(socioIndex)}
                          >
                            <Trash2 className="h-4 w-4" />
                            Remover
                          </Button>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-6 pt-6">
                      {/* Dados Básicos */}
                      {renderSectionTitle("Dados Básicos")}

                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <div className="space-y-2">
                          <Label htmlFor={`nome-${socioIndex}`}>Nome completo</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.nome`}
                            render={({ field }) => (
                              <Input
                                id={`nome-${socioIndex}`}
                                placeholder="Digite o nome completo"
                                {...field}
                              />
                            )}
                          />
                          {errors.socios?.[socioIndex]?.nome && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.nome?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`cpf-${socioIndex}`}>CPF</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.cpf`}
                            render={({ field }) => (
                              <Input
                                id={`cpf-${socioIndex}`}
                                placeholder="000.000.000-00"
                                value={formatCPF(field.value)}
                                onChange={(e) => {
                                  const value = e.target.value.replace(/\D/g, "");
                                  field.onChange(value);
                                }}
                              />
                            )}
                          />
                          {errors.socios?.[socioIndex]?.cpf && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.cpf?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`email-${socioIndex}`}>E-mail</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.email`}
                            render={({ field }) => (
                              <Input
                                id={`email-${socioIndex}`}
                                type="email"
                                placeholder="exemplo@email.com"
                                {...field}
                              />
                            )}
                          />
                          {errors.socios?.[socioIndex]?.email && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.email?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`telefone-${socioIndex}`}>Telefone</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.telefone`}
                            render={({ field }) => (
                              <Input
                                id={`telefone-${socioIndex}`}
                                placeholder="(11) 99999-9999"
                                value={formatPhone(field.value)}
                                onChange={(e) => {
                                  const value = e.target.value.replace(/\D/g, "");
                                  field.onChange(value);
                                }}
                              />
                            )}
                          />
                          {errors.socios?.[socioIndex]?.telefone && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.telefone?.message}
                            </p>
                          )}
                        </div>

                        {/* No campo Data de Admissão: */}
                        <div className="space-y-2">
                          <Label htmlFor={`dataAdmissao-${socioIndex}`}>Data de Admissão</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.dataAdmissao`}
                            render={({ field }) => (
                              <Input
                                type="date"
                                value={field.value ? field.value.toISOString().split("T")[0] : ""}
                                onChange={(e) => {
                                  const date = e.target.value
                                    ? new Date(e.target.value)
                                    : new Date();
                                  field.onChange(date);
                                }}
                                className="w-full"
                              />
                            )}
                          />
                          {errors.socios?.[socioIndex]?.dataAdmissao && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.dataAdmissao?.message}
                            </p>
                          )}
                        </div>

                        {/* No campo Data de Nascimento: */}
                        <div className="space-y-2">
                          <Label htmlFor={`dataNasc-${socioIndex}`}>Data de Nascimento</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.dataNasc`}
                            render={({ field }) => {
                              // Calcular data máxima (hoje - 16 anos)
                              const hoje = new Date();
                              const maxDate = new Date();
                              maxDate.setFullYear(hoje.getFullYear() - 16);

                              // Formatar para input type="date" (YYYY-MM-DD)
                              const maxDateString = maxDate.toISOString().split("T")[0];

                              return (
                                <Input
                                  type="date"
                                  id={`dataNasc-${socioIndex}`}
                                  value={field.value ? field.value.toISOString().split("T")[0] : ""}
                                  onChange={(e) => {
                                    const selectedDate = new Date(e.target.value);
                                    const idade = calcularIdade(selectedDate);

                                    if (idade < 16) {
                                      toast.error("O sócio deve ter pelo menos 16 anos de idade");
                                      return;
                                    }

                                    field.onChange(selectedDate);
                                  }}
                                  max={maxDateString} // Isso impede a seleção de datas futuras a 16 anos atrás
                                  className="w-full"
                                />
                              );
                            }}
                          />
                          {errors.socios?.[socioIndex]?.dataNasc && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.dataNasc?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Endereço */}
                      {renderSectionTitle("Endereço")}

                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <div className="space-y-2">
                          <Label htmlFor={`cep-${socioIndex}`}>CEP</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.endereco.cep`}
                            render={({ field }) => (
                              <div className="relative">
                                <Input
                                  id={`cep-${socioIndex}`}
                                  placeholder="00000-000"
                                  value={formatCEP(field.value)}
                                  onChange={(e) => {
                                    const value = e.target.value.replace(/\D/g, "");
                                    field.onChange(value);
                                    if (value.length === 8) {
                                      handleSearchCep(value, socioIndex);
                                    }
                                  }}
                                />
                                {loadingCep[socioIndex] && (
                                  <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin" />
                                )}
                              </div>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.endereco?.cep && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.endereco?.cep?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`tipoLogradouro-${socioIndex}`}>Tipo de Logradouro</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.endereco.tipoLogradouro`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`tipoLogradouro-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.tiposLogradouro.map((tipo) => (
                                    <SelectItem
                                      key={tipo.value}
                                      value={tipo.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {tipo.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.endereco?.tipoLogradouro && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.endereco?.tipoLogradouro?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`logradouro-${socioIndex}`}>Logradouro</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.endereco.logradouro`}
                            render={({ field }) => (
                              <Input
                                id={`logradouro-${socioIndex}`}
                                placeholder="Nome da rua/avenida"
                                {...field}
                              />
                            )}
                          />
                          {errors.socios?.[socioIndex]?.endereco?.logradouro && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.endereco?.logradouro?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`numero-${socioIndex}`}>Número</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.endereco.numero`}
                            render={({ field }) => (
                              <Input id={`numero-${socioIndex}`} placeholder="Número" {...field} />
                            )}
                          />
                          {errors.socios?.[socioIndex]?.endereco?.numero && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.endereco?.numero?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`bairro-${socioIndex}`}>Bairro</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.endereco.bairro`}
                            render={({ field }) => (
                              <Input id={`bairro-${socioIndex}`} placeholder="Bairro" {...field} />
                            )}
                          />
                          {errors.socios?.[socioIndex]?.endereco?.bairro && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.endereco?.bairro?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`cidade-${socioIndex}`}>Cidade</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.endereco.cidade`}
                            render={({ field }) => (
                              <Input id={`cidade-${socioIndex}`} placeholder="Cidade" {...field} />
                            )}
                          />
                          {errors.socios?.[socioIndex]?.endereco?.cidade && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.endereco?.cidade?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`estado-${socioIndex}`}>Estado</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.endereco.estado`}
                            render={({ field }) => (
                              <Input id={`estado-${socioIndex}`} placeholder="Estado" {...field} />
                            )}
                          />
                          {errors.socios?.[socioIndex]?.endereco?.estado && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.endereco?.estado?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`complemento-${socioIndex}`}>
                            Complemento (opcional)
                          </Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.endereco.complemento`}
                            render={({ field }) => (
                              <Input
                                id={`complemento-${socioIndex}`}
                                placeholder="Complemento"
                                {...field}
                              />
                            )}
                          />
                        </div>
                      </div>

                      {/* Dados Pessoais */}
                      {renderSectionTitle("Dados Pessoais")}

                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <div className="space-y-2">
                          <Label htmlFor={`ufNasc-${socioIndex}`}>Estado de Nascimento</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.ufNasc`}
                            render={({ field }) => (
                              <Select
                                value={field.value}
                                onValueChange={(value) => {
                                  field.onChange(value);
                                  if (value && value.length === 2) {
                                    handleSearchCities(value, socioIndex);
                                  }
                                }}
                              >
                                <SelectTrigger id={`ufNasc-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione o estado" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.estadosDoBrasil.map((estado) => (
                                    <SelectItem
                                      key={estado.value}
                                      value={estado.value}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {estado.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.ufNasc && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.ufNasc?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`cidadeNasc-${socioIndex}`}>
                            Município de Nascimento
                          </Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.cidadeNasc`}
                            render={({ field }) => (
                              <div className="relative">
                                <Select
                                  value={field.value}
                                  onValueChange={field.onChange}
                                  disabled={
                                    !watch(`socios.${socioIndex}.ufNasc`) ||
                                    loadingCities[socioIndex]
                                  }
                                >
                                  <SelectTrigger id={`cidadeNasc-${socioIndex}`}>
                                    <SelectValue
                                      placeholder={
                                        loadingCities[socioIndex]
                                          ? "Carregando cidades..."
                                          : watch(`socios.${socioIndex}.ufNasc`)
                                            ? "Selecione a cidade"
                                            : "Selecione primeiro o estado"
                                      }
                                    />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {getCityOptions(socioIndex).map((cidade) => (
                                      <SelectItem
                                        key={cidade.value}
                                        value={cidade.value}
                                        className="hover:bg-green-100 focus:bg-green-100"
                                      >
                                        {cidade.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                {loadingCities[socioIndex] && (
                                  <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin" />
                                )}
                              </div>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.cidadeNasc && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.cidadeNasc?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`sexo-${socioIndex}`}>Sexo</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.sexo`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`sexo-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.sexo.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.sexo && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.sexo?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`racaCor-${socioIndex}`}>Raça/Cor</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.racaCor`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`racaCor-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.racaCor.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.racaCor && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.racaCor?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`estadoCivil-${socioIndex}`}>Estado Civil</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.estadoCivil`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`estadoCivil-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.estadoCivil.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.estadoCivil && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.estadoCivil?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`escolaridade-${socioIndex}`}>Grau de Instrução</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.escolaridade`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`escolaridade-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.grauInstrucao.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.escolaridade && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.escolaridade?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Deficiências */}
                      {renderSectionTitle("Deficiências")}

                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <Controller
                          control={control}
                          name={`socios.${socioIndex}.defFisica`}
                          render={({ field }) => (
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                checked={field.value === 1}
                                onChange={(checked) => field.onChange(checked ? 1 : 2)}
                              >
                                <Label htmlFor={`defFisica-${socioIndex}`}>
                                  Deficiência Física?
                                </Label>
                              </Checkbox>
                            </div>
                          )}
                        />

                        <Controller
                          control={control}
                          name={`socios.${socioIndex}.defVisual`}
                          render={({ field }) => (
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                checked={field.value === 1}
                                onChange={(checked) => field.onChange(checked ? 1 : 2)}
                              >
                                <Label htmlFor={`defVisual-${socioIndex}`}>
                                  Deficiência Visual?
                                </Label>
                              </Checkbox>
                            </div>
                          )}
                        />

                        <Controller
                          control={control}
                          name={`socios.${socioIndex}.defAuditiva`}
                          render={({ field }) => (
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                checked={field.value === 1}
                                onChange={(checked) => field.onChange(checked ? 1 : 2)}
                              >
                                <Label htmlFor={`defAuditiva-${socioIndex}`}>
                                  Deficiência Auditiva?
                                </Label>
                              </Checkbox>
                            </div>
                          )}
                        />

                        <Controller
                          control={control}
                          name={`socios.${socioIndex}.defIntelectual`}
                          render={({ field }) => (
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                checked={field.value === 1}
                                onChange={(checked) => field.onChange(checked ? 1 : 2)}
                              >
                                <Label htmlFor={`defIntelectual-${socioIndex}`}>
                                  Deficiência Intelectual?
                                </Label>
                              </Checkbox>
                            </div>
                          )}
                        />

                        <Controller
                          control={control}
                          name={`socios.${socioIndex}.defPental`}
                          render={({ field }) => (
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                checked={field.value === 1}
                                onChange={(checked) => field.onChange(checked ? 1 : 2)}
                              >
                                <Label htmlFor={`defPental-${socioIndex}`}>
                                  Deficiência Mental?
                                </Label>
                              </Checkbox>
                            </div>
                          )}
                        />

                        <Controller
                          control={control}
                          name={`socios.${socioIndex}.defCota`}
                          render={({ field }) => (
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                checked={field.value === 1}
                                onChange={(checked) => field.onChange(checked ? 1 : 2)}
                              >
                                <Label htmlFor={`defCota-${socioIndex}`}>PCD - Cotista?</Label>
                              </Checkbox>
                            </div>
                          )}
                        />

                        <Controller
                          control={control}
                          name={`socios.${socioIndex}.defReabilitado`}
                          render={({ field }) => (
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                checked={field.value === 1}
                                onChange={(checked) => field.onChange(checked ? 1 : 2)}
                              >
                                <Label htmlFor={`defReabilitado-${socioIndex}`}>
                                  Deficiência Reabilitado?
                                </Label>
                              </Checkbox>
                            </div>
                          )}
                        />
                      </div>

                      {/* Dados Trabalhistas */}
                      {renderSectionTitle("Dados Trabalhistas")}

                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <Controller
                          control={control}
                          name={`socios.${socioIndex}.optanteFGTS`}
                          render={({ field }) => (
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                checked={field.value === 1}
                                onChange={(checked) => field.onChange(checked ? 1 : 2)}
                              >
                                <Label htmlFor={`optanteFGTS-${socioIndex}`}>
                                  Optante do FGTS?
                                </Label>
                              </Checkbox>
                            </div>
                          )}
                        />

                        <div className="space-y-2">
                          <Label htmlFor={`tipoContrato-${socioIndex}`}>Tipo de Contrato</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.tipoContrato`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`tipoContrato-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.categoriasTrabalhadores.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.tipoContrato && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.tipoContrato?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`tipoVinculo-${socioIndex}`}>Tipo de Vínculo</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.tipoVinculo`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`tipoVinculo-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.vinculosEmpregaticios.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.tipoVinculo && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.tipoVinculo?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`categoriaContrato-${socioIndex}`}>
                            Categoria de Contrato
                          </Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.categoriaContrato`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`categoriaContrato-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.categoriasTrabalhadores.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.categoriaContrato && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.categoriaContrato?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`categoriaESocial-${socioIndex}`}>
                            Categoria eSocial
                          </Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.categoriaESocial`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`categoriaESocial-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.categoriasESocial.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.categoriaESocial && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.categoriaESocial?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`tipoSalario-${socioIndex}`}>Tipo de Salário</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.tipoSalario`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`tipoSalario-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.tipoDeSalario.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.tipoSalario && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.tipoSalario?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`salario-${socioIndex}`}>Salário (R$)</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.salario`}
                            render={({ field }) => (
                              <Input
                                id={`salario-${socioIndex}`}
                                placeholder="0,00"
                                value={formatCurrency(field.value?.toString() || "0")}
                                onChange={(e) => {
                                  const value = e.target.value.replace(/\D/g, "");
                                  field.onChange(parseFloat(value) / 100);
                                }}
                              />
                            )}
                          />
                          {errors.socios?.[socioIndex]?.salario && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.salario?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Condições de Trabalho */}
                      {renderSectionTitle("Condições de Trabalho")}

                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <Controller
                          control={control}
                          name={`socios.${socioIndex}.jaExposto`}
                          render={({ field }) => (
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                checked={field.value === 1}
                                onChange={(checked) => field.onChange(checked ? 1 : 2)}
                              >
                                <Label htmlFor={`jaExposto-${socioIndex}`}>Já Exposto?</Label>
                              </Checkbox>
                            </div>
                          )}
                        />

                        <div className="space-y-2">
                          <Label htmlFor={`agenteNocivo-${socioIndex}`}>Agente Nocivo</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.agenteNocivo`}
                            render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                <SelectTrigger id={`agenteNocivo-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.agenteNocivo.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.agenteNocivo && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.agenteNocivo?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`nomeMae-${socioIndex}`}>Nome da Mãe</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.nomeMae`}
                            render={({ field }) => (
                              <Input
                                id={`nomeMae-${socioIndex}`}
                                placeholder="Nome completo da mãe"
                                {...field}
                              />
                            )}
                          />
                          {errors.socios?.[socioIndex]?.nomeMae && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.nomeMae?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Admissão */}
                      {renderSectionTitle("Admissão")}

                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <div className="space-y-2">
                          <Label htmlFor={`indicativoAdmissao-${socioIndex}`}>
                            Indicativo de Admissão
                          </Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.indicativoAdmissao`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`indicativoAdmissao-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.indicativoAdmissao.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.indicativoAdmissao && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.indicativoAdmissao?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`tipoAdmissao-${socioIndex}`}>Tipo de Admissão</Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.tipoAdmissao`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`tipoAdmissao-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.tipoDeAdmissãoNaRais.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.tipoAdmissao && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.tipoAdmissao?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`tipoRegimePrevidenciario-${socioIndex}`}>
                            Tipo de Regime Previdenciário
                          </Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.tipoRegimePrevidenciario`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`tipoRegimePrevidenciario-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.tipoRegimePrevidenciario.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.tipoRegimePrevidenciario && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.tipoRegimePrevidenciario?.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`tipoRegimeTrabalhista-${socioIndex}`}>
                            Tipo de Regime Trabalhista
                          </Label>
                          <Controller
                            control={control}
                            name={`socios.${socioIndex}.tipoRegimeTrabalhista`}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(parseInt(value))}
                              >
                                <SelectTrigger id={`tipoRegimeTrabalhista-${socioIndex}`}>
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  {U.tipoRegimeTrabalhista.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value.toString()}
                                      className="hover:bg-green-100 focus:bg-green-100"
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.socios?.[socioIndex]?.tipoRegimeTrabalhista && (
                            <p className="text-sm text-destructive">
                              {errors.socios[socioIndex]?.tipoRegimeTrabalhista?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Dependentes */}
                      {renderSectionTitle("Dependentes")}

                      <div className="space-y-4">
                        {socios?.[socioIndex]?.dependentes?.map((_, dependenteIndex) => (
                          <Card
                            key={`dependente-${socioIndex}-${dependenteIndex}`}
                            className="border"
                          >
                            <CardHeader className="bg-secondary/5">
                              <div className="flex items-center justify-between">
                                <CardTitle className="text-base">
                                  Dependente {dependenteIndex + 1}
                                </CardTitle>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => removerDependente(socioIndex, dependenteIndex)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Remover
                                </Button>
                              </div>
                            </CardHeader>

                            <CardContent className="space-y-4 pt-4">
                              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                <div className="space-y-2">
                                  <Label>Nome completo</Label>
                                  <Controller
                                    control={control}
                                    name={`socios.${socioIndex}.dependentes.${dependenteIndex}.nome`}
                                    render={({ field }) => (
                                      <Input placeholder="Nome completo" {...field} />
                                    )}
                                  />
                                  {errors.socios?.[socioIndex]?.dependentes?.[dependenteIndex]
                                    ?.nome && (
                                    <p className="text-sm text-destructive">
                                      {
                                        errors.socios[socioIndex]?.dependentes?.[dependenteIndex]
                                          ?.nome?.message
                                      }
                                    </p>
                                  )}
                                </div>

                                <div className="space-y-2">
                                  <Label>CPF</Label>
                                  <Controller
                                    control={control}
                                    name={`socios.${socioIndex}.dependentes.${dependenteIndex}.cpf`}
                                    render={({ field }) => (
                                      <Input
                                        placeholder="000.000.000-00"
                                        value={field.value ? formatCPF(field.value) : ""} // Handle undefined
                                        onChange={(e) => {
                                          const value = e.target.value.replace(/\D/g, "");
                                          field.onChange(value);
                                        }}
                                      />
                                    )}
                                  />
                                </div>

                                <div className="space-y-2">
                                  <Label>Data de Nascimento</Label>
                                  <Controller
                                    control={control}
                                    name={`socios.${socioIndex}.dependentes.${dependenteIndex}.dataNasc`}
                                    render={({ field }) => (
                                      <Input
                                        type="date"
                                        value={
                                          field.value ? field.value.toISOString().split("T")[0] : ""
                                        }
                                        onChange={(e) => {
                                          const date = e.target.value
                                            ? new Date(e.target.value)
                                            : new Date();
                                          field.onChange(date);
                                        }}
                                        className="w-full"
                                      />
                                    )}
                                  />
                                </div>

                                <div className="space-y-2">
                                  <Label>Parentesco</Label>
                                  <Controller
                                    control={control}
                                    name={`socios.${socioIndex}.dependentes.${dependenteIndex}.parentesco`}
                                    render={({ field }) => (
                                      <Select value={field.value} onValueChange={field.onChange}>
                                        <SelectTrigger>
                                          <SelectValue placeholder="Selecione" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {U.parentesco.map((item) => (
                                            <SelectItem
                                              key={item.value}
                                              value={item.value}
                                              className="hover:bg-green-100 focus:bg-green-100"
                                            >
                                              {item.label}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    )}
                                  />
                                </div>

                                <div className="space-y-2">
                                  <Label>Sexo</Label>
                                  <Controller
                                    control={control}
                                    name={`socios.${socioIndex}.dependentes.${dependenteIndex}.sexo`}
                                    render={({ field }) => (
                                      <Select
                                        value={field.value?.toString()}
                                        onValueChange={(value) => field.onChange(parseInt(value))}
                                      >
                                        <SelectTrigger>
                                          <SelectValue placeholder="Selecione" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {U.sexo.map((item) => (
                                            <SelectItem
                                              key={item.value}
                                              value={item.value.toString()}
                                              className="hover:bg-green-100 focus:bg-green-100"
                                            >
                                              {item.label}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    )}
                                  />
                                </div>

                                <div className="space-y-2">
                                  <Label>Estado Civil</Label>
                                  <Controller
                                    control={control}
                                    name={`socios.${socioIndex}.dependentes.${dependenteIndex}.estadoCivil`}
                                    render={({ field }) => (
                                      <Select
                                        value={field.value?.toString()}
                                        onValueChange={(value) => field.onChange(parseInt(value))}
                                      >
                                        <SelectTrigger>
                                          <SelectValue placeholder="Selecione" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {U.estadoCivil.map((item) => (
                                            <SelectItem
                                              key={item.value}
                                              value={item.value.toString()}
                                              className="hover:bg-green-100 focus:bg-green-100"
                                            >
                                              {item.label}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    )}
                                  />
                                </div>

                                <div className="space-y-2">
                                  <Label>Grau de Instrução</Label>
                                  <Controller
                                    control={control}
                                    name={`socios.${socioIndex}.dependentes.${dependenteIndex}.escolaridade`}
                                    render={({ field }) => (
                                      <Select
                                        value={field.value?.toString()}
                                        onValueChange={(value) => field.onChange(parseInt(value))}
                                      >
                                        <SelectTrigger>
                                          <SelectValue placeholder="Selecione" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {U.grauInstrucao.map((item) => (
                                            <SelectItem
                                              key={item.value}
                                              value={item.value.toString()}
                                              className="hover:bg-green-100 focus:bg-green-100"
                                            >
                                              {item.label}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    )}
                                  />
                                </div>

                                <div className="space-y-2">
                                  <Label>Forma de Controle do IR</Label>
                                  <Controller
                                    control={control}
                                    name={`socios.${socioIndex}.dependentes.${dependenteIndex}.formaControleIR`}
                                    render={({ field }) => (
                                      <Select
                                        value={field.value?.toString()}
                                        onValueChange={(value) => field.onChange(parseInt(value))}
                                      >
                                        <SelectTrigger>
                                          <SelectValue placeholder="Selecione" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {U.formaDeControleDoImpostoDeRenda.map((item) => (
                                            <SelectItem
                                              key={item.value}
                                              value={item.value.toString()}
                                              className="hover:bg-green-100 focus:bg-green-100"
                                            >
                                              {item.label}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    )}
                                  />
                                </div>

                                <div className="space-y-2">
                                  <Controller
                                    control={control}
                                    name={`socios.${socioIndex}.dependentes.${dependenteIndex}.fumante`}
                                    render={({ field }) => (
                                      <div className="flex items-center space-x-2">
                                        <Checkbox
                                          checked={field.value === 1}
                                          onChange={(checked) => field.onChange(checked ? 1 : 2)}
                                        >
                                          <Label>Fumante?</Label>
                                        </Checkbox>
                                      </div>
                                    )}
                                  />
                                </div>

                                <div className="space-y-2">
                                  <Controller
                                    control={control}
                                    name={`socios.${socioIndex}.dependentes.${dependenteIndex}.consomeAlcool`}
                                    render={({ field }) => (
                                      <div className="flex items-center space-x-2">
                                        <Checkbox
                                          checked={field.value === 1}
                                          onChange={(checked) => field.onChange(checked ? 1 : 2)}
                                          variant="white"
                                        >
                                          <Label>Consome Álcool?</Label>
                                        </Checkbox>
                                      </div>
                                    )}
                                  />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}

                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => adicionarDependente(socioIndex)}
                          className="gap-2"
                        >
                          <Plus className="h-4 w-4" />
                          Adicionar Dependente
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Botão de Salvar no final */}
              {/* Botão de Salvar no final - CORRIGIDO */}
              <div className="flex justify-end gap-4 pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate({ to: "/pro-labore/inicial" })}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  // disabled={isSubmitting}
                  className="gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Salvar Sócios
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    console.log("Teste: clicou no botão");
                    console.log("Erros:", errors);
                    console.log("Válido?", isValid);
                    console.log("Dados:", getValues());
                    onSubmit(); // Tente chamar diretamente
                  }}
                >
                  Testar Submit
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    console.log("🔍 DEBUG - Teste Submit");
                    console.log("📋 Dados do formulário:", getValues());
                    console.log("❌ Erros detalhados:");

                    // Mostrar erros detalhados
                    if (errors.socios && errors.socios[0]) {
                      console.log("Erros do sócio 1:");
                      // const socioErrors = errors.socios[0];
                      // Object.keys(socioErrors).forEach((key) => {
                      //   console.log(`  ${key}:`, socioErrors[key]);
                      // });
                    }

                    console.log("✅ Formulário válido?", isValid);

                    // Tentar submeter
                    console.log("🔄 Tentando submit...");
                    onSubmit();
                  }}
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  Debug Submit
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}

// import React, { useState, useEffect, useMemo } from 'react';
// import { useNavigate } from "@tanstack/react-router";
// import { ArrowLeft, Loader2, Plus, Trash2, Users, AlertCircle, Save, RefreshCw, Bug, ChevronDown, ChevronRight, X } from "lucide-react";
// import { toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Separator } from "@/components/ui/separator";
// import { Badge } from "@/components/ui/badge";
// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue,
// } from "@/components/ui/select";
// import {
//     Dialog,
//     DialogContent,
//     DialogDescription,
//     DialogHeader,
//     DialogTitle,
//     DialogTrigger,
// } from "@/components/ui/dialog";
// import { useForm, useFieldArray, Controller } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { useSessionStore } from "@/store/session";
// import * as U from "@/utils/consts";
// import Checkbox from '@/utils/checkbox';
// import { ColaboradorFormData, DependenteFormData, SocioProlaboreDTO } from '@/DTO/pro-labore/registrar-socio/registrar';
// import { SearchAddressService } from '@/services/register/searchAddressService';
// import { httpClientInstance } from '@/services/httpClientInstance';
// import { City, ListMunicipiosProlaboreService } from '@/services/register/ListMunicipiosProlaboreService';
// import { prolaboreFormSchema } from '@/components/pro-labore/registrar-socio/prolabore-schema';
// import { CadastroSocioProlaboreService } from '@/services/api/pro-labore/CadastroSocioProlaboreService';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// const STORAGE_KEY = 'prolabore_form_data';

// // Função utilitária para debugar erros Zod
// const extractZodErrors = (errors: any): string[] => {
//     const messages: string[] = [];

//     const traverseErrors = (obj: any, path: string = '') => {
//         if (obj && typeof obj === 'object') {
//             if (obj.message && typeof obj.message === 'string') {
//                 messages.push(`${path}: ${obj.message}`);
//             }

//             Object.keys(obj).forEach(key => {
//                 const newPath = path ? `${path}.${key}` : key;
//                 if (key !== 'ref') { // Ignorar propriedades do react-hook-form
//                     traverseErrors(obj[key], newPath);
//                 }
//             });
//         }
//     };

//     traverseErrors(errors);
//     return messages;
// };

// // Componente Collapsible customizado
// const CollapsibleSection = ({
//     title,
//     children,
//     defaultOpen = false
// }: {
//     title: string;
//     children: React.ReactNode;
//     defaultOpen?: boolean;
// }) => {
//     const [isOpen, setIsOpen] = useState(defaultOpen);

//     return (
//         <div className="border rounded-lg overflow-hidden">
//             <button
//                 type="button"
//                 onClick={() => setIsOpen(!isOpen)}
//                 className="w-full p-4 bg-gray-50 hover:bg-gray-100 flex items-center justify-between"
//             >
//                 <span className="font-medium">{title}</span>
//                 {isOpen ? (
//                     <ChevronDown className="h-4 w-4" />
//                 ) : (
//                     <ChevronRight className="h-4 w-4" />
//                 )}
//             </button>
//             {isOpen && (
//                 <div className="p-4 bg-white">
//                     {children}
//                 </div>
//             )}
//         </div>
//     );
// };

// export default function RegistrarSociosPage() {
//     const navigate = useNavigate();
//     const { subscriptionPlan } = useSessionStore();
//     const [loadingCep, setLoadingCep] = useState<Record<number, boolean>>({});
//     const [loadingCities, setLoadingCities] = useState<Record<number, boolean>>({});
//     const [cities, setCities] = useState<Record<number, City[]>>({});
//     const [isLoadingData, setIsLoadingData] = useState(true);
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const [debugMode, setDebugMode] = useState(false);
//     const searchAddressService = new SearchAddressService(httpClientInstance);
//     const listMunicipiosProlaboreService = new ListMunicipiosProlaboreService();
//     const cadastroSocioProlaboreService = new CadastroSocioProlaboreService(httpClientInstance)
//     const maximumDateBirth = useMemo(() => {
//         const date = new Date();
//         date.setFullYear(date.getFullYear() - 16);
//         return date;
//     }, []);

//     const canAddMoreSocios = (quantidade: number): boolean => {
//         if (subscriptionPlan === "1" || subscriptionPlan === "2") {
//             return quantidade <= 1;
//         }
//         return true;
//     };

//     const getDependenteDefaultValues = (): DependenteFormData => ({
//         nome: "",
//         cpf: "",
//         dataNasc: new Date(),
//         parentesco: "",
//         sexo: 0,
//         estadoCivil: 0,
//         escolaridade: 0,
//         formaControleIR: 0,
//         fumante: 2,
//         consomeAlcool: 2,
//     });

//     const getColaboradorDefaultValues = (): ColaboradorFormData => ({
//         nome: "",
//         cpf: "",
//         dataAdmissao: new Date(),
//         dataNasc: maximumDateBirth,
//         endereco: {
//             cep: "",
//             estado: "",
//             cidade: "",
//             bairro: "",
//             logradouro: "",
//             numero: "",
//             complemento: "",
//             tipoLogradouro: 0,
//         },
//         email: "",
//         telefone: "",
//         ufNasc: "",
//         cidadeNasc: "",
//         sexo: 0,
//         racaCor: 0,
//         defFisica: 2,
//         defVisual: 2,
//         defAuditiva: 2,
//         defIntelectual: 2,
//         defPental: 2,
//         defCota: 2,
//         defReabilitado: 2,
//         estadoCivil: 0,
//         escolaridade: 0,
//         tipoContrato: 0,
//         optanteFGTS: 2,
//         tipoVinculo: 0,
//         categoriaContrato: 0,
//         categoriaESocial: 0,
//         tipoSalario: 0,
//         salario: 0,
//         agenteNocivo: "",
//         jaExposto: 2,
//         nomeMae: "",
//         indicativoAdmissao: 0,
//         tipoAdmissao: 1,
//         tipoRegimePrevidenciario: 0,
//         tipoRegimeTrabalhista: 0,
//         dependentes: [],
//     });

//     const {
//         control,
//         handleSubmit,
//         watch,
//         setValue,
//         reset,
//         getValues,
//         trigger,
//         formState: { errors, isValid, touchedFields },
//     } = useForm({
//         resolver: zodResolver(prolaboreFormSchema),
//         mode: "onChange",
//         defaultValues: {
//             quantidadeDeColaboradores: 1,
//             socios: [getColaboradorDefaultValues()],
//         },
//     });

//     const { fields: sociosFields, remove: removeSocio } = useFieldArray({
//         control,
//         name: "socios",
//     });

//     const socios = watch("socios");

//     useEffect(() => {
//         loadSavedData();
//     }, []);

//     useEffect(() => {
//         if (!isLoadingData) {
//             const interval = setInterval(() => {
//                 const currentData = getValues();
//                 saveData(currentData);
//             }, 5000);

//             return () => clearInterval(interval);
//         }
//     }, [isLoadingData, getValues]);

//     const loadSavedData = async () => {
//         try {
//             const savedData = localStorage.getItem(STORAGE_KEY);

//             if (savedData) {
//                 const parsedData = JSON.parse(savedData);

//                 if (parsedData.socios) {
//                     parsedData.socios = parsedData.socios.map((socio: any) => ({
//                         ...socio,
//                         dataAdmissao: socio.dataAdmissao ? new Date(socio.dataAdmissao) : new Date(),
//                         dataNasc: socio.dataNasc ? new Date(socio.dataNasc) : new Date(),
//                         dependentes: socio.dependentes ? socio.dependentes.map((dependente: any) => ({
//                             ...dependente,
//                             dataNasc: dependente.dataNasc ? new Date(dependente.dataNasc) : new Date(),
//                         })) : [],
//                     }));
//                 }

//                 reset(parsedData);
//             }

//             setIsLoadingData(false);
//             toast.success("Dados carregados automaticamente");
//         } catch (error) {
//             console.error('Erro ao carregar dados salvos:', error);
//             setIsLoadingData(false);
//             toast.error("Erro ao carregar dados salvos");
//         }
//     };

//     const saveData = async (data: any) => {
//         try {
//             localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
//         } catch (error) {
//             console.error('Erro ao salvar dados:', error);
//         }
//     };

//     const clearSavedData = async () => {
//         try {
//             localStorage.removeItem(STORAGE_KEY);
//             reset({
//                 quantidadeDeColaboradores: 1,
//                 socios: [getColaboradorDefaultValues()],
//             });
//             toast.success("Dados limpos com sucesso");
//         } catch (error) {
//             console.error('Erro ao limpar dados:', error);
//             toast.error("Erro ao limpar dados");
//         }
//     };

//     // Função para debug avançado
//     const performAdvancedDebug = () => {
//         const data = getValues();
//         const errorMessages = extractZodErrors(errors);

//         console.group("🔍 DEBUG AVANÇADO - Validação do Formulário");
//         console.log("📋 Dados completos do formulário:", JSON.stringify(data, null, 2));
//         console.log("📋 Dados brutos:", data);

//         console.log("❌ Erros do formulário:", errors);
//         console.log("📝 Mensagens de erro extraídas:", errorMessages);

//         console.log("✅ Formulário válido?", isValid);
//         console.log("👆 Campos tocados:", touchedFields);

//         // Verificar campos obrigatórios específicos
//         console.log("🔎 Verificando campos obrigatórios:");

//         // Verificar sócio 1
//         const socio1 = data.socios?.[0];
//         if (socio1) {
//             console.log("Sócio 1 - Nome:", socio1.nome || "VAZIO");
//             console.log("Sócio 1 - CPF:", socio1.cpf || "VAZIO");
//             console.log("Sócio 1 - Email:", socio1.email || "VAZIO");
//             console.log("Sócio 1 - Telefone:", socio1.telefone || "VAZIO");
//             console.log("Sócio 1 - Data Nasc:", socio1.dataNasc || "VAZIO");
//             console.log("Sócio 1 - Data Admissao:", socio1.dataAdmissao || "VAZIO");
//             console.log("Sócio 1 - Salário:", socio1.salario || "VAZIO");

//             // Verificar endereço
//             console.log("Sócio 1 - CEP:", socio1.endereco?.cep || "VAZIO");
//             console.log("Sócio 1 - Estado:", socio1.endereco?.estado || "VAZIO");
//             console.log("Sócio 1 - Cidade:", socio1.endereco?.cidade || "VAZIO");
//             console.log("Sócio 1 - Logradouro:", socio1.endereco?.logradouro || "VAZIO");
//             console.log("Sócio 1 - Número:", socio1.endereco?.numero || "VAZIO");
//             console.log("Sócio 1 - Bairro:", socio1.endereco?.bairro || "VAZIO");
//         }

//         // Verificar esquema Zod específico
//         console.log("🧪 Testando validação parcial:");
//         trigger().then(isValid => {
//             console.log("Validação após trigger:", isValid);
//         });

//         console.groupEnd();

//         // Mostrar em toast
//         toast.error(`Formulário inválido. ${errorMessages.length} erro(s) encontrado(s)`, {
//             duration: 10000,
//             action: {
//                 label: 'Ver detalhes',
//                 onClick: () => setDebugMode(true)
//             }
//         });

//         // Abrir modal de debug
//         setDebugMode(true);
//     };

//     const handleSearchCep = async (cep: string, socioIndex: number) => {
//         const numericCep = cep.replace(/[^0-9]/g, "");

//         if (numericCep.length !== 8) return;

//         setLoadingCep(prev => ({ ...prev, [socioIndex]: true }));
//         console.log("cep", numericCep)

//         try {
//             const res = await searchAddressService.exec(numericCep);

//             if (res.bairro) {
//                 const { estado, cidade, bairro, logradouro } = res;
//                 console.log("res cep", res)
//                 setValue(`socios.${socioIndex}.endereco.estado`, estado, { shouldValidate: true });
//                 setValue(`socios.${socioIndex}.endereco.cidade`, cidade, { shouldValidate: true });
//                 setValue(`socios.${socioIndex}.endereco.bairro`, bairro, { shouldValidate: true });
//                 setValue(`socios.${socioIndex}.endereco.logradouro`, logradouro, { shouldValidate: true });
//                 setValue(`socios.${socioIndex}.endereco.cep`, numericCep, { shouldValidate: true });

//                 toast.success("Endereço encontrado automaticamente");
//             }
//         } catch (error) {
//             console.error('Erro ao buscar CEP:', error);
//             toast.error("CEP não encontrado ou inválido");
//         } finally {
//             setLoadingCep(prev => ({ ...prev, [socioIndex]: false }));
//         }
//     };

//     const handleSearchCities = async (uf: string, socioIndex: number) => {
//         setLoadingCities(prev => ({ ...prev, [socioIndex]: true }));

//         try {
//             const res = await listMunicipiosProlaboreService.exec(uf);

//             if (res.sucesso) {
//                 setCities(prev => ({
//                     ...prev,
//                     [socioIndex]: res.cidades
//                 }));
//             } else {
//                 toast.error("Não foi possível carregar as cidades");
//                 setCities(prev => ({
//                     ...prev,
//                     [socioIndex]: []
//                 }));
//             }
//         } catch (error) {
//             console.error('Erro ao buscar cidades:', error);
//             toast.error("Erro ao buscar cidades");
//             setCities(prev => ({
//                 ...prev,
//                 [socioIndex]: []
//             }));
//         } finally {
//             setLoadingCities(prev => ({ ...prev, [socioIndex]: false }));
//         }
//     };

//     const getCityOptions = (socioIndex: number) => {
//         const cityList = cities[socioIndex] || [];
//         return cityList.map(city => ({
//             value: city.nome,
//             label: city.nome
//         }));
//     };

//     const formatCPF = (value: string) => {
//         const numbers = value.replace(/\D/g, '');
//         return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
//     };

//     const formatPhone = (value: string) => {
//         const numbers = value.replace(/\D/g, '');
//         if (numbers.length === 11) {
//             return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
//         }
//         if (numbers.length === 10) {
//             return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
//         }
//         return numbers;
//     };

//     const formatCEP = (value: string) => {
//         const numbers = value.replace(/\D/g, '');
//         return numbers.replace(/(\d{5})(\d{3})/, '$1-$2');
//     };

//     const formatCurrency = (value: string) => {
//         const numbers = value.replace(/\D/g, '');
//         const number = parseFloat(numbers) / 100;
//         return number.toLocaleString('pt-BR', {
//             style: 'currency',
//             currency: 'BRL'
//         });
//     };

//     const adicionarDependente = (socioIndex: number) => {
//         const currentSocios = getValues().socios;
//         const updatedSocios = [...currentSocios];

//         // Garante que dependentes seja um array
//         const currentDependentes = updatedSocios[socioIndex].dependentes || [];

//         updatedSocios[socioIndex] = {
//             ...updatedSocios[socioIndex],
//             dependentes: [
//                 ...currentDependentes,
//                 getDependenteDefaultValues()
//             ]
//         };

//         setValue("socios", updatedSocios);
//     };

//     const removerDependente = (socioIndex: number, dependenteIndex: number) => {
//         const currentSocios = getValues().socios;
//         const updatedSocios = [...currentSocios];

//         // Use o operador de coalescência para garantir um array
//         const currentDependentes = updatedSocios[socioIndex].dependentes || [];

//         updatedSocios[socioIndex] = {
//             ...updatedSocios[socioIndex],
//             dependentes: currentDependentes.filter((_, index) => index !== dependenteIndex)
//         };

//         setValue("socios", updatedSocios, { shouldValidate: true });
//     };

//     const formatarDataComHora = (data: Date): string => {
//         if (!data) return '';

//         const ano = data.getFullYear();
//         const mes = String(data.getMonth() + 1).padStart(2, '0');
//         const dia = String(data.getDate()).padStart(2, '0');
//         const horas = String(data.getHours()).padStart(2, '0');
//         const minutos = String(data.getMinutes()).padStart(2, '0');
//         const segundos = String(data.getSeconds()).padStart(2, '0');
//         const milissegundos = String(data.getMilliseconds()).padStart(3, '0');

//         return `${ano}-${mes}-${dia} ${horas}:${minutos}:${segundos}.${milissegundos}`;
//     };

//     const onSubmit = handleSubmit(async (data) => {
//         console.log("🔄 Iniciando submit...");
//         setIsSubmitting(true);

//         if (!canAddMoreSocios(data.quantidadeDeColaboradores)) {
//             setIsSubmitting(false);
//             return;
//         }

//         try {
//             const sociosMapeados = data.socios.map((socio) => {
//                 const limparCPF = (cpf: string): string => cpf.replace(/\D/g, '');
//                 const limparTelefone = (telefone: string): string => {
//                     const apenasNumeros = telefone.replace(/\D/g, '');
//                     if (apenasNumeros.startsWith('55')) {
//                         return apenasNumeros.substring(2);
//                     }
//                     return apenasNumeros;
//                 };
//                 const toBoolean = (value: number): boolean => value === 1;

//                 const dependentesMapeados = socio.dependentes.map(dependente => ({
//                     nome: dependente.nome,
//                     dataNasc: dependente.dataNasc,
//                     parentesco: dependente.parentesco.toString(),
//                     cpf: limparCPF(dependente.cpf),
//                     sexo: dependente.sexo,
//                     estadoCivil: dependente.estadoCivil,
//                     escolaridade: dependente.escolaridade,
//                     formaControleIR: dependente.formaControleIR.toString(),
//                     fumante: toBoolean(dependente.fumante),
//                     consomeAlcool: toBoolean(dependente.consomeAlcool)
//                 }));

//                 return {
//                     nome: socio.nome,
//                     cpf: limparCPF(socio.cpf),
//                     dataNasc: socio.dataNasc,
//                     dataAdmissao: socio.dataAdmissao,
//                     endereco: {
//                         cep: socio.endereco.cep,
//                         estado: socio.endereco.estado,
//                         cidade: socio.endereco.cidade,
//                         bairro: socio.endereco.bairro,
//                         logradouro: socio.endereco.logradouro,
//                         numero: socio.endereco.numero,
//                         complemento: socio.endereco.complemento || "",
//                         tipoLogradouro: socio.endereco.tipoLogradouro.toString()
//                     },
//                     telefone: limparTelefone(socio.telefone),
//                     email: socio.email,
//                     ufNasc: socio.ufNasc,
//                     cidadeNasc: socio.cidadeNasc,
//                     sexo: socio.sexo,
//                     racaCor: socio.racaCor,
//                     defFisica: toBoolean(socio.defFisica),
//                     defVisual: toBoolean(socio.defVisual),
//                     defAuditiva: toBoolean(socio.defAuditiva),
//                     defPental: toBoolean(socio.defPental),
//                     defIntelectual: toBoolean(socio.defIntelectual),
//                     defReabilitado: toBoolean(socio.defReabilitado),
//                     defCota: toBoolean(socio.defCota),
//                     estadoCivil: socio.estadoCivil,
//                     escolaridade: socio.escolaridade,
//                     salario: socio.salario,
//                     tipoSalario: socio.tipoSalario.toString(),
//                     agenteNocivo: socio.agenteNocivo,
//                     jaExposto: socio.jaExposto.toString(),
//                     nomeMae: socio.nomeMae,
//                     tipoRegimePrevidenciario: socio.tipoRegimePrevidenciario.toString(),
//                     tipoRegimeTrabalhista: socio.tipoRegimeTrabalhista.toString(),
//                     tipoAdmissao: socio.tipoAdmissao.toString(),
//                     tipoContrato: socio.tipoContrato.toString(),
//                     optanteFGTS: toBoolean(socio.optanteFGTS),
//                     tipoVinculo: socio.tipoVinculo.toString(),
//                     categoriaContrato: socio.categoriaContrato.toString(),
//                     categoriaESocial: socio.categoriaESocial.toString(),
//                     indicativoAdmissao: socio.indicativoAdmissao.toString(),
//                     dependentes: dependentesMapeados
//                 };
//             });

//             const dadosParaEnviar: SocioProlaboreDTO[] = sociosMapeados

//             console.log("📤 Dados para enviar:", dadosParaEnviar);
//             const response = await cadastroSocioProlaboreService.exec(dadosParaEnviar);

//             if (response.success || response.sucesso) {
//                 localStorage.removeItem(STORAGE_KEY);
//                 reset({
//                     quantidadeDeColaboradores: 1,
//                     socios: [getColaboradorDefaultValues()],
//                 });

//                 toast.success("Sócios cadastrados com sucesso!");
//                 navigate({ to: "/pro-labore/inicial" });
//             }

//         } catch (error) {
//             console.error('Erro ao cadastrar sócios:', error);
//             toast.error("Erro ao cadastrar sócios. Tente novamente.");
//         } finally {
//             setIsSubmitting(false);
//         }
//     });

//     const quantidadeOptions = [
//         { value: 1, label: "1" },
//         ...((subscriptionPlan === "1" || subscriptionPlan === "2")
//             ? []
//             : [2, 3, 4, 5, 6, 7, 8, 9, 10].map(value => ({
//                 value,
//                 label: value.toString()
//             }))
//         )
//     ];

//     const renderSectionTitle = (title: string) => (
//         <div className="mb-4">
//             <h3 className="text-lg font-semibold text-foreground">{title}</h3>
//             <Separator className="mt-2" />
//         </div>
//     );

//     // Componente para mostrar erros detalhados - SEM ACCORDION
//     const DebugErrors = () => {
//         const errorMessages = extractZodErrors(errors);
//         const [activeTab, setActiveTab] = useState("errors");

//         return (
//             <Dialog open={debugMode} onOpenChange={setDebugMode}>
//                 <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
//                     <DialogHeader>
//                         <DialogTitle className="flex items-center justify-between">
//                             <div className="flex items-center gap-2">
//                                 <Bug className="h-5 w-5" />
//                                 Debug - Erros de Validação
//                             </div>
//                             <Button
//                                 variant="ghost"
//                                 size="sm"
//                                 onClick={() => setDebugMode(false)}
//                             >
//                                 <X className="h-4 w-4" />
//                             </Button>
//                         </DialogTitle>
//                         <DialogDescription>
//                             {errorMessages.length} erro(s) encontrado(s) no formulário
//                         </DialogDescription>
//                     </DialogHeader>

//                     <div className="space-y-4">
//                         <div className="bg-red-50 border border-red-200 rounded-lg p-4">
//                             <h4 className="font-semibold text-red-700 mb-2">Status do Formulário:</h4>
//                             <div className="grid grid-cols-2 gap-2">
//                                 <div className="text-sm">
//                                     <span className="font-medium">Válido:</span>
//                                     <Badge variant={isValid ? "success" : "destructive"} className="ml-2">
//                                         {isValid ? "SIM" : "NÃO"}
//                                     </Badge>
//                                 </div>
//                                 <div className="text-sm">
//                                     <span className="font-medium">Total de erros:</span>
//                                     <Badge variant="destructive" className="ml-2">
//                                         {errorMessages.length}
//                                     </Badge>
//                                 </div>
//                             </div>
//                         </div>

//                         {/* Tabs simples em vez de Accordion */}
//                         <div className="border rounded-lg overflow-hidden">
//                             <div className="flex border-b">
//                                 <button
//                                     type="button"
//                                     onClick={() => setActiveTab("errors")}
//                                     className={`flex-1 py-3 px-4 text-center font-medium ${activeTab === "errors"
//                                             ? "bg-gray-100 border-b-2 border-blue-500"
//                                             : "hover:bg-gray-50"
//                                         }`}
//                                 >
//                                     Erros Detalhados ({errorMessages.length})
//                                 </button>
//                                 <button
//                                     type="button"
//                                     onClick={() => setActiveTab("data")}
//                                     className={`flex-1 py-3 px-4 text-center font-medium ${activeTab === "data"
//                                             ? "bg-gray-100 border-b-2 border-blue-500"
//                                             : "hover:bg-gray-50"
//                                         }`}
//                                 >
//                                     Dados do Formulário
//                                 </button>
//                                 <button
//                                     type="button"
//                                     onClick={() => setActiveTab("schema")}
//                                     className={`flex-1 py-3 px-4 text-center font-medium ${activeTab === "schema"
//                                             ? "bg-gray-100 border-b-2 border-blue-500"
//                                             : "hover:bg-gray-50"
//                                         }`}
//                                 >
//                                     Info do Schema
//                                 </button>
//                             </div>

//                             <div className="p-4">
//                                 {activeTab === "errors" && (
//                                     <div className="space-y-2 max-h-60 overflow-y-auto">
//                                         {errorMessages.length > 0 ? (
//                                             errorMessages.map((message, index) => (
//                                                 <div
//                                                     key={index}
//                                                     className="bg-red-50 border border-red-100 rounded p-3 text-sm"
//                                                 >
//                                                     <div className="font-medium text-red-700">
//                                                         Erro {index + 1}:
//                                                     </div>
//                                                     <div className="text-red-600 mt-1">
//                                                         {message}
//                                                     </div>
//                                                 </div>
//                                             ))
//                                         ) : (
//                                             <div className="text-green-600">
//                                                 Nenhum erro encontrado no formato Zod
//                                             </div>
//                                         )}
//                                     </div>
//                                 )}

//                                 {activeTab === "data" && (
//                                     <div>
//                                         <pre className="bg-gray-50 p-3 rounded text-xs overflow-x-auto max-h-60">
//                                             {JSON.stringify(getValues(), null, 2)}
//                                         </pre>
//                                     </div>
//                                 )}

//                                 {activeTab === "schema" && (
//                                     <div className="space-y-4">
//                                         <div>
//                                             <h5 className="font-medium mb-2">Campos obrigatórios principais:</h5>
//                                             <ul className="list-disc pl-5 space-y-1 text-sm">
//                                                 <li><code className="bg-gray-100 px-1 rounded">quantidadeDeColaboradores</code> (number)</li>
//                                                 <li><code className="bg-gray-100 px-1 rounded">socios[0].nome</code> (string)</li>
//                                                 <li><code className="bg-gray-100 px-1 rounded">socios[0].cpf</code> (string - 11 dígitos)</li>
//                                                 <li><code className="bg-gray-100 px-1 rounded">socios[0].email</code> (email válido)</li>
//                                                 <li><code className="bg-gray-100 px-1 rounded">socios[0].telefone</code> (string)</li>
//                                                 <li><code className="bg-gray-100 px-1 rounded">socios[0].dataAdmissao</code> (Date)</li>
//                                                 <li><code className="bg-gray-100 px-1 rounded">socios[0].dataNasc</code> (Date - mínimo 16 anos)</li>
//                                                 <li><code className="bg-gray-100 px-1 rounded">socios[0].endereco.*</code> (todos campos obrigatórios)</li>
//                                                 <li><code className="bg-gray-100 px-1 rounded">socios[0].salario</code> (number)</li>
//                                             </ul>
//                                         </div>

//                                         <div className="p-3 bg-blue-50 border border-blue-100 rounded">
//                                             <div className="font-medium text-blue-700">Dicas:</div>
//                                             <ul className="text-sm text-blue-600 mt-1 space-y-1">
//                                                 <li>• CPF deve ter exatamente 11 dígitos (apenas números)</li>
//                                                 <li>• Email deve ser um formato válido</li>
//                                                 <li>• Datas devem ser objetos Date válidos</li>
//                                                 <li>• Campos numéricos não podem ser strings vazias</li>
//                                                 <li>• Campos obrigatórios do endereço: CEP, Estado, Cidade, Bairro, Logradouro, Número</li>
//                                             </ul>
//                                         </div>
//                                     </div>
//                                 )}
//                             </div>
//                         </div>

//                         <div className="flex gap-2 justify-end">
//                             <Button
//                                 variant="outline"
//                                 onClick={() => {
//                                     console.log("Dados para debug:", getValues());
//                                     console.log("Erros detalhados:", errors);
//                                     console.log("Erros extraídos:", errorMessages);
//                                 }}
//                             >
//                                 Log no Console
//                             </Button>
//                             <Button
//                                 variant="outline"
//                                 onClick={() => {
//                                     trigger().then(isValid => {
//                                         toast.info(`Validação após trigger: ${isValid ? 'VÁLIDO' : 'INVÁLIDO'}`);
//                                     });
//                                 }}
//                             >
//                                 Forçar Validação
//                             </Button>
//                         </div>
//                     </div>
//                 </DialogContent>
//             </Dialog>
//         );
//     };

//     if (isLoadingData) {
//         return (
//             <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background flex items-center justify-center">
//                 <div className="text-center space-y-4">
//                     <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
//                     <p className="text-muted-foreground">Carregando dados salvos...</p>
//                 </div>
//             </div>
//         );
//     };

//     const calcularIdade = (dataNascimento: Date): number => {
//         const hoje = new Date();
//         const anoNasc = dataNascimento.getFullYear();
//         const mesNasc = dataNascimento.getMonth();
//         const diaNasc = dataNascimento.getDate();

//         const anoAtual = hoje.getFullYear();
//         const mesAtual = hoje.getMonth();
//         const diaAtual = hoje.getDate();

//         let idade = anoAtual - anoNasc;

//         // Ajustar se ainda não fez aniversário este ano
//         if (mesAtual < mesNasc || (mesAtual === mesNasc && diaAtual < diaNasc)) {
//             idade--;
//         }

//         return idade;
//     };

//     return (
//         <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background">
//             <div className="container mx-auto px-4 py-8 space-y-8">
//                 {/* Header */}
//                 <header className="flex items-center justify-between gap-3">
//                     <Button
//                         variant="ghost"
//                         onClick={() => navigate({ to: "/pro-labore/inicial" })}
//                         className="gap-2"
//                     >
//                         <ArrowLeft className="h-4 w-4" />
//                         Voltar para Pró-Labore
//                     </Button>

//                     <div className="flex gap-2">
//                         <Button
//                             variant="outline"
//                             onClick={clearSavedData}
//                             className="gap-2"
//                         >
//                             <RefreshCw className="h-4 w-4" />
//                             Limpar Dados
//                         </Button>

//                         <Button
//                             variant="outline"
//                             onClick={performAdvancedDebug}
//                             className="gap-2 bg-yellow-50 hover:bg-yellow-100 text-yellow-700 border-yellow-200"
//                         >
//                             <Bug className="h-4 w-4" />
//                             Debug
//                         </Button>
//                     </div>
//                 </header>

//                 {/* Main Card */}
//                 <form onSubmit={onSubmit}>
//                     <Card className="shadow-lg">
//                         <CardHeader>
//                             <div className="flex items-center gap-3">
//                                 <div className="p-3 rounded-lg bg-primary/10">
//                                     <Users className="h-8 w-8 text-primary" />
//                                 </div>
//                                 <div>
//                                     <CardTitle className="text-3xl font-bold">Registrar Sócio(s)</CardTitle>
//                                     <CardDescription>Cadastre os sócios e suas participações na empresa</CardDescription>
//                                 </div>
//                             </div>
//                         </CardHeader>

//                         <CardContent className="space-y-8">
//                             {/* Quantidade de Sócios */}
//                             <div className="space-y-4">
//                                 <Label htmlFor="quantidade-socios">Quantidade de sócios:</Label>
//                                 <Controller
//                                     control={control}
//                                     name="quantidadeDeColaboradores"
//                                     render={({ field }) => (
//                                         <Select
//                                             value={field.value?.toString()}
//                                             onValueChange={(value) => {
//                                                 const numValue = parseInt(value);
//                                                 field.onChange(numValue);

//                                                 if (!canAddMoreSocios(numValue)) {
//                                                     return;
//                                                 }

//                                                 const currentSocios = getValues().socios;
//                                                 const newSocios = Array(numValue)
//                                                     .fill(null)
//                                                     .map((_, i) => currentSocios[i] || getColaboradorDefaultValues());
//                                                 setValue("socios", newSocios, { shouldValidate: true });
//                                             }}
//                                         >
//                                             <SelectTrigger id="quantidade-socios" className="w-full ">
//                                                 <SelectValue placeholder="Selecione a quantidade" />
//                                             </SelectTrigger>
//                                             <SelectContent>
//                                                 {quantidadeOptions.map((option) => (
//                                                     <SelectItem key={option.value} value={option.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                         {option.label} sócio(s)
//                                                     </SelectItem>
//                                                 ))}
//                                             </SelectContent>
//                                         </Select>
//                                     )}
//                                 />
//                                 {errors.quantidadeDeColaboradores && (
//                                     <p className="text-sm text-destructive">{errors.quantidadeDeColaboradores.message}</p>
//                                 )}
//                             </div>

//                             <Separator />

//                             {/* Lista de Sócios */}
//                             <div className="space-y-8">
//                                 {sociosFields.map((field, socioIndex) => (
//                                     <Card key={field.id} className="border-2">
//                                         <CardHeader className="bg-secondary/10">
//                                             <div className="flex items-center justify-between">
//                                                 <div className="flex items-center gap-2">
//                                                     <Badge variant="success">Sócio {socioIndex + 1}</Badge>
//                                                     {socioIndex === 0 && (
//                                                         <div className="rounded-lg border-amber-500 bg-amber-50 border p-3 flex items-start gap-2">
//                                                             <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
//                                                             <p className="text-amber-700 text-sm">
//                                                                 Todos os dados para o Sócio 1 devem ser do diretor
//                                                             </p>
//                                                         </div>
//                                                     )}
//                                                 </div>
//                                                 {sociosFields.length > 1 && (
//                                                     <Button
//                                                         variant="destructive"
//                                                         size="sm"
//                                                         onClick={() => removeSocio(socioIndex)}
//                                                     >
//                                                         <Trash2 className="h-4 w-4" />
//                                                         Remover
//                                                     </Button>
//                                                 )}
//                                             </div>
//                                         </CardHeader>

//                                         <CardContent className="space-y-6 pt-6">
//                                             {/* Dados Básicos */}
//                                             {renderSectionTitle("Dados Básicos")}

//                                             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`nome-${socioIndex}`}>Nome completo *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.nome`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 id={`nome-${socioIndex}`}
//                                                                 placeholder="Digite o nome completo"
//                                                                 {...field}
//                                                                 className={errors.socios?.[socioIndex]?.nome ? "border-destructive" : ""}
//                                                             />
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.nome && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.nome?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`cpf-${socioIndex}`}>CPF *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.cpf`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 id={`cpf-${socioIndex}`}
//                                                                 placeholder="000.000.000-00"
//                                                                 value={field.value ? formatCPF(field.value) : ""}
//                                                                 onChange={(e) => {
//                                                                     const value = e.target.value.replace(/\D/g, '');
//                                                                     field.onChange(value);
//                                                                 }}
//                                                                 className={errors.socios?.[socioIndex]?.cpf ? "border-destructive" : ""}
//                                                             />
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.cpf && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.cpf?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`email-${socioIndex}`}>E-mail *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.email`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 id={`email-${socioIndex}`}
//                                                                 type="email"
//                                                                 placeholder="exemplo@email.com"
//                                                                 {...field}
//                                                                 className={errors.socios?.[socioIndex]?.email ? "border-destructive" : ""}
//                                                             />
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.email && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.email?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`telefone-${socioIndex}`}>Telefone *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.telefone`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 id={`telefone-${socioIndex}`}
//                                                                 placeholder="(11) 99999-9999"
//                                                                 value={formatPhone(field.value)}
//                                                                 onChange={(e) => {
//                                                                     const value = e.target.value.replace(/\D/g, '');
//                                                                     field.onChange(value);
//                                                                 }}
//                                                                 className={errors.socios?.[socioIndex]?.telefone ? "border-destructive" : ""}
//                                                             />
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.telefone && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.telefone?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 {/* No campo Data de Admissão: */}
//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`dataAdmissao-${socioIndex}`}>Data de Admissão *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.dataAdmissao`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 type="date"
//                                                                 value={field.value ? field.value.toISOString().split('T')[0] : ''}

//                                                                 onChange={(e) => {
//                                                                     const date = e.target.value ? new Date(e.target.value) : new Date();
//                                                                     field.onChange(date);
//                                                                 }}
//                                                                 className={`w-full ${errors.socios?.[socioIndex]?.dataAdmissao ? "border-destructive" : ""}`}
//                                                             />
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.dataAdmissao && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.dataAdmissao?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 {/* No campo Data de Nascimento: */}
//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`dataNasc-${socioIndex}`}>Data de Nascimento *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.dataNasc`}
//                                                         render={({ field }) => {
//                                                             // Calcular data máxima (hoje - 16 anos)
//                                                             const hoje = new Date();
//                                                             const maxDate = new Date();
//                                                             maxDate.setFullYear(hoje.getFullYear() - 16);

//                                                             // Formatar para input type="date" (YYYY-MM-DD)
//                                                             const maxDateString = maxDate.toISOString().split('T')[0];

//                                                             return (
//                                                                 <Input
//                                                                     type="date"
//                                                                     id={`dataNasc-${socioIndex}`}
//                                                                     value={field.value ? field.value.toISOString().split('T')[0] : ''}
//                                                                     onChange={(e) => {
//                                                                         const selectedDate = new Date(e.target.value);
//                                                                         const idade = calcularIdade(selectedDate);

//                                                                         if (idade < 16) {
//                                                                             toast.error("O sócio deve ter pelo menos 16 anos de idade");
//                                                                             return;
//                                                                         }

//                                                                         field.onChange(selectedDate);
//                                                                     }}
//                                                                     max={maxDateString} // Isso impede a seleção de datas futuras a 16 anos atrás
//                                                                     className={`w-full ${errors.socios?.[socioIndex]?.dataNasc ? "border-destructive" : ""}`}
//                                                                 />
//                                                             );
//                                                         }}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.dataNasc && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.dataNasc?.message}</p>
//                                                     )}
//                                                 </div>

//                                             </div>

//                                             {/* Endereço */}
//                                             {renderSectionTitle("Endereço *")}

//                                             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`cep-${socioIndex}`}>CEP *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.endereco.cep`}
//                                                         render={({ field }) => (
//                                                             <div className="relative">
//                                                                 <Input
//                                                                     id={`cep-${socioIndex}`}
//                                                                     placeholder="00000-000"
//                                                                     value={formatCEP(field.value)}
//                                                                     onChange={(e) => {
//                                                                         const value = e.target.value.replace(/\D/g, '');
//                                                                         field.onChange(value);
//                                                                         if (value.length === 8) {
//                                                                             handleSearchCep(value, socioIndex);
//                                                                         }
//                                                                     }}
//                                                                     className={errors.socios?.[socioIndex]?.endereco?.cep ? "border-destructive" : ""}
//                                                                 />
//                                                                 {loadingCep[socioIndex] && (
//                                                                     <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin" />
//                                                                 )}
//                                                             </div>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.endereco?.cep && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.endereco?.cep?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`tipoLogradouro-${socioIndex}`}>Tipo de Logradouro *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.endereco.tipoLogradouro`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger
//                                                                     id={`tipoLogradouro-${socioIndex}`}
//                                                                     className={errors.socios?.[socioIndex]?.endereco?.tipoLogradouro ? "border-destructive" : ""}
//                                                                 >
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.tiposLogradouro.map((tipo) => (
//                                                                         <SelectItem key={tipo.value} value={tipo.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {tipo.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.endereco?.tipoLogradouro && (
//                                                         <p className="text-sm text-destructive">
//                                                             {errors.socios[socioIndex]?.endereco?.tipoLogradouro?.message}
//                                                         </p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`logradouro-${socioIndex}`}>Logradouro *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.endereco.logradouro`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 id={`logradouro-${socioIndex}`}
//                                                                 placeholder="Nome da rua/avenida"
//                                                                 {...field}
//                                                                 className={errors.socios?.[socioIndex]?.endereco?.logradouro ? "border-destructive" : ""}
//                                                             />
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.endereco?.logradouro && (
//                                                         <p className="text-sm text-destructive">
//                                                             {errors.socios[socioIndex]?.endereco?.logradouro?.message}
//                                                         </p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`numero-${socioIndex}`}>Número *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.endereco.numero`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 id={`numero-${socioIndex}`}
//                                                                 placeholder="Número"
//                                                                 {...field}
//                                                                 className={errors.socios?.[socioIndex]?.endereco?.numero ? "border-destructive" : ""}
//                                                             />
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.endereco?.numero && (
//                                                         <p className="text-sm text-destructive">
//                                                             {errors.socios[socioIndex]?.endereco?.numero?.message}
//                                                         </p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`bairro-${socioIndex}`}>Bairro *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.endereco.bairro`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 id={`bairro-${socioIndex}`}
//                                                                 placeholder="Bairro"
//                                                                 {...field}
//                                                                 className={errors.socios?.[socioIndex]?.endereco?.bairro ? "border-destructive" : ""}
//                                                             />
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.endereco?.bairro && (
//                                                         <p className="text-sm text-destructive">
//                                                             {errors.socios[socioIndex]?.endereco?.bairro?.message}
//                                                         </p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`cidade-${socioIndex}`}>Cidade *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.endereco.cidade`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 id={`cidade-${socioIndex}`}
//                                                                 placeholder="Cidade"
//                                                                 {...field}
//                                                                 className={errors.socios?.[socioIndex]?.endereco?.cidade ? "border-destructive" : ""}
//                                                             />
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.endereco?.cidade && (
//                                                         <p className="text-sm text-destructive">
//                                                             {errors.socios[socioIndex]?.endereco?.cidade?.message}
//                                                         </p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`estado-${socioIndex}`}>Estado *</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.endereco.estado`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 id={`estado-${socioIndex}`}
//                                                                 placeholder="Estado"
//                                                                 {...field}
//                                                                 className={errors.socios?.[socioIndex]?.endereco?.estado ? "border-destructive" : ""}
//                                                             />
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.endereco?.estado && (
//                                                         <p className="text-sm text-destructive">
//                                                             {errors.socios[socioIndex]?.endereco?.estado?.message}
//                                                         </p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`complemento-${socioIndex}`}>Complemento (opcional)</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.endereco.complemento`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 id={`complemento-${socioIndex}`}
//                                                                 placeholder="Complemento"
//                                                                 {...field}
//                                                             />
//                                                         )}
//                                                     />
//                                                 </div>
//                                             </div>

//                                             {/* Continue com o resto do formulário... */}
//                                             {/* Dados Pessoais */}
//                                             {renderSectionTitle("Dados Pessoais")}

//                                             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`ufNasc-${socioIndex}`}>Estado de Nascimento</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.ufNasc`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value}
//                                                                 onValueChange={(value) => {
//                                                                     field.onChange(value);
//                                                                     if (value && value.length === 2) {
//                                                                         handleSearchCities(value, socioIndex);
//                                                                     }
//                                                                 }}
//                                                             >
//                                                                 <SelectTrigger id={`ufNasc-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione o estado" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.estadosDoBrasil.map((estado) => (
//                                                                         <SelectItem key={estado.value} value={estado.value} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {estado.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.ufNasc && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.ufNasc?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`cidadeNasc-${socioIndex}`}>Município de Nascimento</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.cidadeNasc`}
//                                                         render={({ field }) => (
//                                                             <div className="relative">
//                                                                 <Select
//                                                                     value={field.value}
//                                                                     onValueChange={field.onChange}
//                                                                     disabled={!watch(`socios.${socioIndex}.ufNasc`) || loadingCities[socioIndex]}
//                                                                 >
//                                                                     <SelectTrigger id={`cidadeNasc-${socioIndex}`}>
//                                                                         <SelectValue placeholder={
//                                                                             loadingCities[socioIndex]
//                                                                                 ? "Carregando cidades..."
//                                                                                 : watch(`socios.${socioIndex}.ufNasc`)
//                                                                                     ? "Selecione a cidade"
//                                                                                     : "Selecione primeiro o estado"
//                                                                         } />
//                                                                     </SelectTrigger>
//                                                                     <SelectContent>
//                                                                         {getCityOptions(socioIndex).map((cidade) => (
//                                                                             <SelectItem key={cidade.value} value={cidade.value} className="hover:bg-green-100 focus:bg-green-100">
//                                                                                 {cidade.label}
//                                                                             </SelectItem>
//                                                                         ))}
//                                                                     </SelectContent>
//                                                                 </Select>
//                                                                 {loadingCities[socioIndex] && (
//                                                                     <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin" />
//                                                                 )}
//                                                             </div>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.cidadeNasc && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.cidadeNasc?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`sexo-${socioIndex}`}>Sexo</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.sexo`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`sexo-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.sexo.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.sexo && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.sexo?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`racaCor-${socioIndex}`}>Raça/Cor</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.racaCor`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`racaCor-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.racaCor.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.racaCor && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.racaCor?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`estadoCivil-${socioIndex}`}>Estado Civil</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.estadoCivil`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`estadoCivil-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.estadoCivil.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.estadoCivil && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.estadoCivil?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`escolaridade-${socioIndex}`}>Grau de Instrução</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.escolaridade`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`escolaridade-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.grauInstrucao.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.escolaridade && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.escolaridade?.message}</p>
//                                                     )}
//                                                 </div>
//                                             </div>

//                                             {/* Deficiências */}
//                                             {renderSectionTitle("Deficiências")}

//                                             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//                                                 <Controller
//                                                     control={control}
//                                                     name={`socios.${socioIndex}.defFisica`}
//                                                     render={({ field }) => (
//                                                         <div className="flex items-center space-x-2">
//                                                             <Checkbox
//                                                                 checked={field.value === 1}
//                                                                 onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                                                             >
//                                                                 <Label htmlFor={`defFisica-${socioIndex}`}>Deficiência Física?</Label>
//                                                             </Checkbox>
//                                                         </div>
//                                                     )}
//                                                 />

//                                                 <Controller
//                                                     control={control}
//                                                     name={`socios.${socioIndex}.defVisual`}
//                                                     render={({ field }) => (
//                                                         <div className="flex items-center space-x-2">
//                                                             <Checkbox
//                                                                 checked={field.value === 1}
//                                                                 onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                                                             >
//                                                                 <Label htmlFor={`defVisual-${socioIndex}`}>Deficiência Visual?</Label>
//                                                             </Checkbox>
//                                                         </div>
//                                                     )}
//                                                 />

//                                                 <Controller
//                                                     control={control}
//                                                     name={`socios.${socioIndex}.defAuditiva`}
//                                                     render={({ field }) => (
//                                                         <div className="flex items-center space-x-2">
//                                                             <Checkbox

//                                                                 checked={field.value === 1}
//                                                                 onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                                                             >
//                                                                 <Label htmlFor={`defAuditiva-${socioIndex}`}>Deficiência Auditiva?</Label>
//                                                             </Checkbox>
//                                                         </div>
//                                                     )}
//                                                 />

//                                                 <Controller
//                                                     control={control}
//                                                     name={`socios.${socioIndex}.defIntelectual`}
//                                                     render={({ field }) => (
//                                                         <div className="flex items-center space-x-2">
//                                                             <Checkbox

//                                                                 checked={field.value === 1}
//                                                                 onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                                                             >
//                                                                 <Label htmlFor={`defIntelectual-${socioIndex}`}>Deficiência Intelectual?</Label>
//                                                             </Checkbox>
//                                                         </div>
//                                                     )}
//                                                 />

//                                                 <Controller
//                                                     control={control}
//                                                     name={`socios.${socioIndex}.defPental`}
//                                                     render={({ field }) => (
//                                                         <div className="flex items-center space-x-2">
//                                                             <Checkbox

//                                                                 checked={field.value === 1}
//                                                                 onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                                                             >
//                                                                 <Label htmlFor={`defPental-${socioIndex}`}>Deficiência Mental?</Label>
//                                                             </Checkbox>
//                                                         </div>
//                                                     )}
//                                                 />

//                                                 <Controller
//                                                     control={control}
//                                                     name={`socios.${socioIndex}.defCota`}
//                                                     render={({ field }) => (
//                                                         <div className="flex items-center space-x-2">
//                                                             <Checkbox

//                                                                 checked={field.value === 1}
//                                                                 onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                                                             >
//                                                                 <Label htmlFor={`defCota-${socioIndex}`}>PCD - Cotista?</Label>
//                                                             </Checkbox>
//                                                         </div>
//                                                     )}
//                                                 />

//                                                 <Controller
//                                                     control={control}
//                                                     name={`socios.${socioIndex}.defReabilitado`}
//                                                     render={({ field }) => (
//                                                         <div className="flex items-center space-x-2">
//                                                             <Checkbox

//                                                                 checked={field.value === 1}
//                                                                 onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                                                             >
//                                                                 <Label htmlFor={`defReabilitado-${socioIndex}`}>Deficiência Reabilitado?</Label>
//                                                             </Checkbox>
//                                                         </div>
//                                                     )}
//                                                 />
//                                             </div>

//                                             {/* Dados Trabalhistas */}
//                                             {renderSectionTitle("Dados Trabalhistas")}

//                                             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//                                                 <Controller
//                                                     control={control}
//                                                     name={`socios.${socioIndex}.optanteFGTS`}
//                                                     render={({ field }) => (
//                                                         <div className="flex items-center space-x-2">
//                                                             <Checkbox
//                                                                 checked={field.value === 1}
//                                                                 onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                                                             >
//                                                                 <Label htmlFor={`optanteFGTS-${socioIndex}`}>Optante do FGTS?</Label>
//                                                             </Checkbox>
//                                                         </div>
//                                                     )}
//                                                 />

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`tipoContrato-${socioIndex}`}>Tipo de Contrato</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.tipoContrato`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`tipoContrato-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.categoriasTrabalhadores.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.tipoContrato && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.tipoContrato?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`tipoVinculo-${socioIndex}`}>Tipo de Vínculo</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.tipoVinculo`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`tipoVinculo-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.vinculosEmpregaticios.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.tipoVinculo && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.tipoVinculo?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`categoriaContrato-${socioIndex}`}>Categoria de Contrato</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.categoriaContrato`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`categoriaContrato-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.categoriasTrabalhadores.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.categoriaContrato && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.categoriaContrato?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`categoriaESocial-${socioIndex}`}>Categoria eSocial</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.categoriaESocial`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`categoriaESocial-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.categoriasESocial.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.categoriaESocial && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.categoriaESocial?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`tipoSalario-${socioIndex}`}>Tipo de Salário</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.tipoSalario`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`tipoSalario-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.tipoDeSalario.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.tipoSalario && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.tipoSalario?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`salario-${socioIndex}`}>Salário (R$)</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.salario`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 id={`salario-${socioIndex}`}
//                                                                 placeholder="0,00"
//                                                                 value={formatCurrency(field.value?.toString() || "0")}
//                                                                 onChange={(e) => {
//                                                                     const value = e.target.value.replace(/\D/g, '');
//                                                                     field.onChange(parseFloat(value) / 100);
//                                                                 }}
//                                                             />
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.salario && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.salario?.message}</p>
//                                                     )}
//                                                 </div>
//                                             </div>

//                                             {/* Condições de Trabalho */}
//                                             {renderSectionTitle("Condições de Trabalho")}

//                                             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//                                                 <Controller
//                                                     control={control}
//                                                     name={`socios.${socioIndex}.jaExposto`}
//                                                     render={({ field }) => (
//                                                         <div className="flex items-center space-x-2">
//                                                             <Checkbox

//                                                                 checked={field.value === 1}
//                                                                 onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                                                             >
//                                                                 <Label htmlFor={`jaExposto-${socioIndex}`}>Já Exposto?</Label>
//                                                             </Checkbox>
//                                                         </div>
//                                                     )}
//                                                 />

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`agenteNocivo-${socioIndex}`}>Agente Nocivo</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.agenteNocivo`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value}
//                                                                 onValueChange={field.onChange}
//                                                             >
//                                                                 <SelectTrigger id={`agenteNocivo-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.agenteNocivo.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.agenteNocivo && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.agenteNocivo?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`nomeMae-${socioIndex}`}>Nome da Mãe</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.nomeMae`}
//                                                         render={({ field }) => (
//                                                             <Input
//                                                                 id={`nomeMae-${socioIndex}`}
//                                                                 placeholder="Nome completo da mãe"
//                                                                 {...field}
//                                                             />
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.nomeMae && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.nomeMae?.message}</p>
//                                                     )}
//                                                 </div>
//                                             </div>

//                                             {/* Admissão */}
//                                             {renderSectionTitle("Admissão")}

//                                             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`indicativoAdmissao-${socioIndex}`}>Indicativo de Admissão</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.indicativoAdmissao`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`indicativoAdmissao-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.indicativoAdmissao.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.indicativoAdmissao && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.indicativoAdmissao?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`tipoAdmissao-${socioIndex}`}>Tipo de Admissão</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.tipoAdmissao`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`tipoAdmissao-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.tipoDeAdmissãoNaRais.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.tipoAdmissao && (
//                                                         <p className="text-sm text-destructive">{errors.socios[socioIndex]?.tipoAdmissao?.message}</p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`tipoRegimePrevidenciario-${socioIndex}`}>Tipo de Regime Previdenciário</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.tipoRegimePrevidenciario`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`tipoRegimePrevidenciario-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.tipoRegimePrevidenciario.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.tipoRegimePrevidenciario && (
//                                                         <p className="text-sm text-destructive">
//                                                             {errors.socios[socioIndex]?.tipoRegimePrevidenciario?.message}
//                                                         </p>
//                                                     )}
//                                                 </div>

//                                                 <div className="space-y-2">
//                                                     <Label htmlFor={`tipoRegimeTrabalhista-${socioIndex}`}>Tipo de Regime Trabalhista</Label>
//                                                     <Controller
//                                                         control={control}
//                                                         name={`socios.${socioIndex}.tipoRegimeTrabalhista`}
//                                                         render={({ field }) => (
//                                                             <Select
//                                                                 value={field.value?.toString()}
//                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                             >
//                                                                 <SelectTrigger id={`tipoRegimeTrabalhista-${socioIndex}`}>
//                                                                     <SelectValue placeholder="Selecione" />
//                                                                 </SelectTrigger>
//                                                                 <SelectContent>
//                                                                     {U.tipoRegimeTrabalhista.map((item) => (
//                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                             {item.label}
//                                                                         </SelectItem>
//                                                                     ))}
//                                                                 </SelectContent>
//                                                             </Select>
//                                                         )}
//                                                     />
//                                                     {errors.socios?.[socioIndex]?.tipoRegimeTrabalhista && (
//                                                         <p className="text-sm text-destructive">
//                                                             {errors.socios[socioIndex]?.tipoRegimeTrabalhista?.message}
//                                                         </p>
//                                                     )}
//                                                 </div>
//                                             </div>

//                                             {/* Dependentes */}
//                                             {renderSectionTitle("Dependentes")}

//                                             <div className="space-y-4">
//                                                 {socios?.[socioIndex]?.dependentes?.map((_, dependenteIndex) => (
//                                                     <Card key={`dependente-${socioIndex}-${dependenteIndex}`} className="border">
//                                                         <CardHeader className="bg-secondary/5">
//                                                             <div className="flex items-center justify-between">
//                                                                 <CardTitle className="text-base">Dependente {dependenteIndex + 1}</CardTitle>
//                                                                 <Button
//                                                                     variant="destructive"
//                                                                     size="sm"
//                                                                     onClick={() => removerDependente(socioIndex, dependenteIndex)}
//                                                                 >
//                                                                     <Trash2 className="h-4 w-4" />
//                                                                     Remover
//                                                                 </Button>
//                                                             </div>
//                                                         </CardHeader>

//                                                         <CardContent className="space-y-4 pt-4">
//                                                             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//                                                                 <div className="space-y-2">
//                                                                     <Label>Nome completo</Label>
//                                                                     <Controller
//                                                                         control={control}
//                                                                         name={`socios.${socioIndex}.dependentes.${dependenteIndex}.nome`}
//                                                                         render={({ field }) => (
//                                                                             <Input
//                                                                                 placeholder="Nome completo"
//                                                                                 {...field}
//                                                                             />
//                                                                         )}
//                                                                     />
//                                                                     {errors.socios?.[socioIndex]?.dependentes?.[dependenteIndex]?.nome && (
//                                                                         <p className="text-sm text-destructive">
//                                                                             {errors.socios[socioIndex]?.dependentes?.[dependenteIndex]?.nome?.message}
//                                                                         </p>
//                                                                     )}
//                                                                 </div>

//                                                                 <div className="space-y-2">
//                                                                     <Label>CPF</Label>
//                                                                     <Controller
//                                                                         control={control}
//                                                                         name={`socios.${socioIndex}.dependentes.${dependenteIndex}.cpf`}
//                                                                         render={({ field }) => (
//                                                                             <Input
//                                                                                 placeholder="000.000.000-00"
//                                                                                 value={field.value ? formatCPF(field.value) : ""} // Handle undefined
//                                                                                 onChange={(e) => {
//                                                                                     const value = e.target.value.replace(/\D/g, '');
//                                                                                     field.onChange(value);
//                                                                                 }}
//                                                                             />
//                                                                         )}
//                                                                     />
//                                                                 </div>

//                                                                 <div className="space-y-2">
//                                                                     <Label>Data de Nascimento</Label>
//                                                                     <Controller
//                                                                         control={control}
//                                                                         name={`socios.${socioIndex}.dependentes.${dependenteIndex}.dataNasc`}
//                                                                         render={({ field }) => (
//                                                                             <Input
//                                                                                 type="date"
//                                                                                 value={field.value ? field.value.toISOString().split('T')[0] : ''}
//                                                                                 onChange={(e) => {
//                                                                                     const date = e.target.value ? new Date(e.target.value) : new Date();
//                                                                                     field.onChange(date);
//                                                                                 }}
//                                                                                 className="w-full"
//                                                                             />
//                                                                         )}
//                                                                     />

//                                                                 </div>

//                                                                 <div className="space-y-2">
//                                                                     <Label>Parentesco</Label>
//                                                                     <Controller
//                                                                         control={control}
//                                                                         name={`socios.${socioIndex}.dependentes.${dependenteIndex}.parentesco`}
//                                                                         render={({ field }) => (
//                                                                             <Select
//                                                                                 value={field.value}
//                                                                                 onValueChange={field.onChange}
//                                                                             >
//                                                                                 <SelectTrigger>
//                                                                                     <SelectValue placeholder="Selecione" />
//                                                                                 </SelectTrigger>
//                                                                                 <SelectContent>
//                                                                                     {U.parentesco.map((item) => (
//                                                                                         <SelectItem key={item.value} value={item.value} className="hover:bg-green-100 focus:bg-green-100">
//                                                                                             {item.label}
//                                                                                         </SelectItem>
//                                                                                     ))}
//                                                                                 </SelectContent>
//                                                                             </Select>
//                                                                         )}
//                                                                     />
//                                                                 </div>

//                                                                 <div className="space-y-2">
//                                                                     <Label>Sexo</Label>
//                                                                     <Controller
//                                                                         control={control}
//                                                                         name={`socios.${socioIndex}.dependentes.${dependenteIndex}.sexo`}
//                                                                         render={({ field }) => (
//                                                                             <Select
//                                                                                 value={field.value?.toString()}
//                                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                                             >
//                                                                                 <SelectTrigger>
//                                                                                     <SelectValue placeholder="Selecione" />
//                                                                                 </SelectTrigger>
//                                                                                 <SelectContent>
//                                                                                     {U.sexo.map((item) => (
//                                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                                             {item.label}
//                                                                                         </SelectItem>
//                                                                                     ))}
//                                                                                 </SelectContent>
//                                                                             </Select>
//                                                                         )}
//                                                                     />
//                                                                 </div>

//                                                                 <div className="space-y-2">
//                                                                     <Label>Estado Civil</Label>
//                                                                     <Controller
//                                                                         control={control}
//                                                                         name={`socios.${socioIndex}.dependentes.${dependenteIndex}.estadoCivil`}
//                                                                         render={({ field }) => (
//                                                                             <Select
//                                                                                 value={field.value?.toString()}
//                                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                                             >
//                                                                                 <SelectTrigger>
//                                                                                     <SelectValue placeholder="Selecione" />
//                                                                                 </SelectTrigger>
//                                                                                 <SelectContent>
//                                                                                     {U.estadoCivil.map((item) => (
//                                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                                             {item.label}
//                                                                                         </SelectItem>
//                                                                                     ))}
//                                                                                 </SelectContent>
//                                                                             </Select>
//                                                                         )}
//                                                                     />
//                                                                 </div>

//                                                                 <div className="space-y-2">
//                                                                     <Label>Grau de Instrução</Label>
//                                                                     <Controller
//                                                                         control={control}
//                                                                         name={`socios.${socioIndex}.dependentes.${dependenteIndex}.escolaridade`}
//                                                                         render={({ field }) => (
//                                                                             <Select
//                                                                                 value={field.value?.toString()}
//                                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                                             >
//                                                                                 <SelectTrigger>
//                                                                                     <SelectValue placeholder="Selecione" />
//                                                                                 </SelectTrigger>
//                                                                                 <SelectContent>
//                                                                                     {U.grauInstrucao.map((item) => (
//                                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                                             {item.label}
//                                                                                         </SelectItem>
//                                                                                     ))}
//                                                                                 </SelectContent>
//                                                                             </Select>
//                                                                         )}
//                                                                     />
//                                                                 </div>

//                                                                 <div className="space-y-2">
//                                                                     <Label>Forma de Controle do IR</Label>
//                                                                     <Controller
//                                                                         control={control}
//                                                                         name={`socios.${socioIndex}.dependentes.${dependenteIndex}.formaControleIR`}
//                                                                         render={({ field }) => (
//                                                                             <Select
//                                                                                 value={field.value?.toString()}
//                                                                                 onValueChange={(value) => field.onChange(parseInt(value))}
//                                                                             >
//                                                                                 <SelectTrigger>
//                                                                                     <SelectValue placeholder="Selecione" />
//                                                                                 </SelectTrigger>
//                                                                                 <SelectContent>
//                                                                                     {U.formaDeControleDoImpostoDeRenda.map((item) => (
//                                                                                         <SelectItem key={item.value} value={item.value.toString()} className="hover:bg-green-100 focus:bg-green-100">
//                                                                                             {item.label}
//                                                                                         </SelectItem>
//                                                                                     ))}
//                                                                                 </SelectContent>
//                                                                             </Select>
//                                                                         )}
//                                                                     />
//                                                                 </div>

//                                                                 <div className="space-y-2">
//                                                                     <Controller
//                                                                         control={control}
//                                                                         name={`socios.${socioIndex}.dependentes.${dependenteIndex}.fumante`}
//                                                                         render={({ field }) => (
//                                                                             <div className="flex items-center space-x-2">
//                                                                                 <Checkbox
//                                                                                     checked={field.value === 1}
//                                                                                     onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                                                                                 >
//                                                                                     <Label>Fumante?</Label>
//                                                                                 </Checkbox>
//                                                                             </div>
//                                                                         )}
//                                                                     />
//                                                                 </div>

//                                                                 <div className="space-y-2">
//                                                                     <Controller
//                                                                         control={control}
//                                                                         name={`socios.${socioIndex}.dependentes.${dependenteIndex}.consomeAlcool`}
//                                                                         render={({ field }) => (
//                                                                             <div className="flex items-center space-x-2">
//                                                                                 <Checkbox
//                                                                                     checked={field.value === 1}
//                                                                                     onChange={(checked) => field.onChange(checked ? 1 : 2)}
//                                                                                     variant="white"
//                                                                                 >
//                                                                                     <Label>Consome Álcool?</Label>
//                                                                                 </Checkbox>
//                                                                             </div>
//                                                                         )}
//                                                                     />
//                                                                 </div>
//                                                             </div>
//                                                         </CardContent>
//                                                     </Card>
//                                                 ))}

//                                                 <Button
//                                                     type="button"
//                                                     variant="outline"
//                                                     onClick={() => adicionarDependente(socioIndex)}
//                                                     className="gap-2"
//                                                 >
//                                                     <Plus className="h-4 w-4" />
//                                                     Adicionar Dependente
//                                                 </Button>
//                                             </div>
//                                         </CardContent>
//                                     </Card>
//                                 ))}
//                             </div>

//                             {/* Botão de Salvar no final - com status de validação */}
//                             <div className="flex justify-between items-center pt-6 border-t">
//                                 <div className="text-sm text-muted-foreground">
//                                     Status do formulário:
//                                     <Badge
//                                         variant={isValid ? "success" : "destructive"}
//                                         className="ml-2"
//                                     >
//                                         {isValid ? "VÁLIDO" : "INVÁLIDO"}
//                                     </Badge>
//                                     {!isValid && (
//                                         <span className="ml-2 text-destructive">
//                                             ({extractZodErrors(errors).length} erro(s))
//                                         </span>
//                                     )}
//                                 </div>

//                                 <div className="flex gap-4">
//                                     <Button
//                                         type="button"
//                                         variant="outline"
//                                         onClick={() => navigate({ to: "/pro-labore/inicial" })}
//                                     >
//                                         Cancelar
//                                     </Button>
//                                     <Button
//                                         type="button"
//                                         variant="outline"
//                                         onClick={performAdvancedDebug}
//                                         className="gap-2 bg-yellow-50 hover:bg-yellow-100 text-yellow-700 border-yellow-200"
//                                     >
//                                         <Bug className="h-4 w-4" />
//                                         Debug
//                                     </Button>
//                                     <Button
//                                         type="submit"
//                                         disabled={!isValid || isSubmitting}
//                                         className="gap-2"
//                                     >
//                                         {isSubmitting ? (
//                                             <>
//                                                 <Loader2 className="h-4 w-4 animate-spin" />
//                                                 Salvando...
//                                             </>
//                                         ) : (
//                                             <>
//                                                 <Save className="h-4 w-4" />
//                                                 Salvar Sócios
//                                             </>
//                                         )}
//                                     </Button>
//                                 </div>
//                             </div>
//                         </CardContent>
//                     </Card>
//                 </form>

//                 {/* Modal de Debug */}
//                 <DebugErrors />
//             </div>
//         </div>
//     );
// }
