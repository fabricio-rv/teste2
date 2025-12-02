import { zodResolver } from "@hookform/resolvers/zod";
import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Input as ShadcnInput } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ButtonPersonalizado } from "../../../components/button/ButtonPersonalizado/ButtonPersonalizado";
import type { IPagesRegister } from "../../../pages/register/Register";
import { httpClientInstance } from "../../../services/httpClientInstance";
import {
  type City,
  ListMunicipiosProlaboreService,
} from "../../../services/register/ListMunicipiosProlaboreService";
import persistenceService from "../../../services/register/persistenceService";
import { SearchAddressService } from "../../../services/register/searchAddressService";
import registerStore from "../../../store/registes";
import { estadosDoBrasil } from "../../../utils/consts";
import { maskZipCode } from "../../../utils/format/zipCode";
import { type Step3FormData, step3Schema } from "../Step3/schemas";
import * as S from "./styles";

interface Step3Props {
  nextPage: (page_id: IPagesRegister) => void;
  onRegistrationComplete?: () => void;
}

export default function Step3({ nextPage }: Step3Props) {
  const searchAddressService = useMemo(() => new SearchAddressService(httpClientInstance), []);
  const listMunicipiosProlaboreService = useMemo(() => new ListMunicipiosProlaboreService(), []);
  const [, setLoading] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [cities, setCities] = useState<City[]>([]);
  const [numeroResidencia, setNumeroResidencia] = useState("");
  const { endereco, setEndereco, getDadosCompletos } = registerStore();
  const saveTimeout = useRef<NodeJS.Timeout | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
    setError,
    getValues,
    watch,
  } = useForm<Step3FormData>({
    mode: "all",
    resolver: zodResolver(step3Schema),
    defaultValues: {
      cep: endereco.cep ? maskZipCode(endereco.cep) : "",
      estado: endereco.estado || "",
      cidade: endereco.cidade || "",
      bairro: endereco.bairro || "",
      logradouro: endereco.logradouro || "",
    },
  });

  const watchedEstado = watch("estado");

  const handleSearchCities = useCallback(
    async (uf: string): Promise<void> => {
      setLoadingCities(true);
      setValue("cidade", "");

      try {
        const res = await listMunicipiosProlaboreService.exec(uf);
        if (res.sucesso) {
          setCities(res.cidades || []);
        } else {
          alert("Não foi possível carregar as cidades.");
          setCities([]);
        }
      } catch (error) {
        alert("Erro ao buscar cidades.");
        console.error(error);
        setCities([]);
      } finally {
        setLoadingCities(false);
      }
    },
    [listMunicipiosProlaboreService, setValue],
  );

  const loadSavedData = useCallback(async () => {
    try {
      const savedProgress = await persistenceService.loadProgress();

      if (savedProgress?.formData.step3) {
        const { cep, estado, cidade, bairro, logradouro, numero } = savedProgress.formData.step3;

        if (cep) setValue("cep", maskZipCode(cep));
        if (estado) {
          setValue("estado", estado);
          if (estado.length === 2) {
            handleSearchCities(estado);
          }
        }
        if (cidade) setValue("cidade", cidade);
        if (bairro) setValue("bairro", bairro);
        if (logradouro) setValue("logradouro", logradouro);
        if (numero) setNumeroResidencia(numero);

        setEndereco({
          cep: cep || "",
          estado: estado || "",
          cidade: cidade || "",
          bairro: bairro || "",
          logradouro: logradouro || "",
          numero: numero || "",
        });
      }
    } catch (error) {
      console.error("Erro ao carregar dados salvos do Step3:", error);
    }
  }, [handleSearchCities, setEndereco, setValue]);

  const saveCurrentData = useCallback(async () => {
    try {
      const formData = getDadosCompletos();
      const currentFormValues = getValues();

      const step3Data = {
        cep: currentFormValues.cep
          ? currentFormValues.cep.replace(/[^0-9]/g, "")
          : formData.endereco.cep,
        estado: currentFormValues.estado || formData.endereco.estado,
        cidade: currentFormValues.cidade || formData.endereco.cidade,
        bairro: currentFormValues.bairro || formData.endereco.bairro,
        logradouro: currentFormValues.logradouro || formData.endereco.logradouro,
        numero: numeroResidencia || formData.endereco.numero,
      };

      setEndereco(step3Data);

      const currentProgress = (await persistenceService.loadProgress()) || {
        currentPage: "step3",
        formData: {},
        timestamp: Date.now(),
      };

      const updatedProgress = {
        ...currentProgress,
        formData: {
          ...currentProgress.formData,
          step3: step3Data,
        },
        timestamp: Date.now(),
      };

      await persistenceService.saveProgress(updatedProgress);
    } catch (error) {
      console.error("Erro ao salvar dados do Step3:", error);
    }
  }, [getDadosCompletos, getValues, numeroResidencia, setEndereco]);

  const queueSave = useCallback(() => {
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => {
      void saveCurrentData();
    }, 250);
  }, [saveCurrentData]);

  useEffect(() => {
    loadSavedData();
  }, [loadSavedData]);

  useEffect(() => {
    if (watchedEstado && watchedEstado.trim() !== "" && watchedEstado.length === 2) {
      handleSearchCities(watchedEstado);
    } else {
      setCities([]);
      setValue("cidade", "");
    }
  }, [watchedEstado, handleSearchCities, setValue]);

  useEffect(() => {
    const subscription = watch(() => {
      queueSave();
    });
    return () => subscription.unsubscribe();
  }, [watch, queueSave]);

  useEffect(
    () => () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    },
    [],
  );

  const handleChangeCep = async (inputValue: string) => {
    const numericValue = inputValue.replace(/[^0-9]/g, "");

    if (numericValue.length < 8) {
      setValue("cep", maskZipCode(numericValue), { shouldValidate: true });
      return;
    }

    if (numericValue.length === 8) {
      setLoading(true);
      try {
        const res = await searchAddressService.exec(inputValue);

        const { estado, cidade, bairro, logradouro } = res;

        if (estado) {
          const estadoSigla = converterEstadoParaSigla(estado);

          if (estadoSigla) {
            setValue("estado", estadoSigla, { shouldValidate: true });

            if (estadoSigla.length === 2) {
              await handleSearchCities(estadoSigla);

              setTimeout(() => {
                if (cidade) {
                  setValue("cidade", cidade, { shouldValidate: true });
                }
              }, 100);
            }
          }
        }

        if (bairro) {
          setValue("bairro", bairro, { shouldValidate: true });
        }

        if (logradouro) {
          setValue("logradouro", logradouro, { shouldValidate: true });
        }

        setEndereco({
          ...getValues(),
          estado: estado ? converterEstadoParaSigla(estado) || "" : "",
          cidade: cidade || "",
          bairro: bairro || "",
          logradouro: logradouro || "",
          cep: numericValue,
          numero: numeroResidencia,
        });
        queueSave();
      } catch (error) {
        setError("cep", { message: error instanceof Error ? error.message : "Erro ao buscar CEP" });
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
  };

  const converterEstadoParaSigla = (nomeEstado: string | undefined): string => {
    if (!nomeEstado) return "";

    const estadosMap: { [key: string]: string } = {
      Acre: "AC",
      Alagoas: "AL",
      Amapá: "AP",
      Amazonas: "AM",
      Bahia: "BA",
      Ceará: "CE",
      "Distrito Federal": "DF",
      "Espírito Santo": "ES",
      Goiás: "GO",
      Maranhão: "MA",
      "Mato Grosso": "MT",
      "Mato Grosso do Sul": "MS",
      "Minas Gerais": "MG",
      Pará: "PA",
      Paraíba: "PB",
      Paraná: "PR",
      Pernambuco: "PE",
      Piauí: "PI",
      "Rio de Janeiro": "RJ",
      "Rio Grande do Norte": "RN",
      "Rio Grande do Sul": "RS",
      Rondônia: "RO",
      Roraima: "RR",
      "Santa Catarina": "SC",
      "São Paulo": "SP",
      Sergipe: "SE",
      Tocantins: "TO",
    };

    return estadosMap[nomeEstado] || "";
  };

  const handleNumeroChange = (text: string) => {
    setNumeroResidencia(text);
    queueSave();
  };

  const updateStoreOnChange = () => {
    const currentValues = getValues();
    setEndereco({
      ...currentValues,
      cep: currentValues.cep ? currentValues.cep.replace(/[^0-9]/g, "") : "",
      numero: numeroResidencia,
    });
    queueSave();
  };

  const cityOptions = cities.map((city) => ({
    label: city.nome,
    value: city.nome,
  }));

  const handleSkip = () => {
    setValue("cep", "");
    setValue("estado", "");
    setValue("cidade", "");
    setValue("bairro", "");
    setValue("logradouro", "");
    setNumeroResidencia("");

    setEndereco({
      cep: "",
      estado: "",
      cidade: "",
      bairro: "",
      logradouro: "",
      numero: "",
    });

    queueSave();
    nextPage("planos");
  };

  const onSubmit = () => {
    handleSubmit((data) => {
      const enderecoCompleto = {
        ...data,
        cep: data.cep ? data.cep.replace(/[^0-9]/g, "") : "",
        numero: numeroResidencia,
      };

      setEndereco(enderecoCompleto);
      queueSave();
      nextPage("planos");
    })();
  };

  return (
    <>
      <S.ContentHeader>
        <S.HeaderTop />
        <S.Title>Mais alguns dados e finalizamos!</S.Title>
      </S.ContentHeader>

      <S.ContentBody className="space-y-4">
        <Controller
          name="cep"
          control={control}
          render={({ field }) => (
            <div className="space-y-2">
              <Label htmlFor="cep" className="text-white">
                CEP (opcional)
              </Label>
              <ShadcnInput
                id="cep"
                placeholder="00000-000"
                value={field.value || ""}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  const numericText = e.target.value.replace(/[^0-9]/g, "");
                  field.onChange(maskZipCode(numericText));
                  handleChangeCep(numericText);
                }}
                onBlur={(e) => {
                  const cepValue = e.target.value?.replace(/[^0-9]/g, "") || "";
                  if (cepValue.length > 0 && cepValue.length !== 8) {
                    setError("cep", { message: "CEP deve conter 8 dígitos" });
                  }
                }}
              />
              {errors.cep?.message && <p className="text-sm text-red-200">{errors.cep.message}</p>}
            </div>
          )}
        />

        <Controller
          name="estado"
          control={control}
          render={({ field }) => (
            <div className="space-y-2">
              <Label htmlFor="estado" className="text-white">
                Estado (opcional)
              </Label>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  updateStoreOnChange();
                }}
              >
                <SelectTrigger id="estado" className="bg-white text-foreground">
                  <SelectValue placeholder="Selecione seu estado" />
                </SelectTrigger>
                <SelectContent 
                  position="popper" 
                  side="bottom" 
                  sideOffset={4}
                  avoidCollisions={false}
                  collisionPadding={0}
                >
                  {estadosDoBrasil.map((estado) => (
                    <SelectItem key={estado.value} value={estado.value}>
                      {estado.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.estado?.message && (
                <p className="text-sm text-red-200">{errors.estado.message}</p>
              )}
            </div>
          )}
        />

        <Controller
          name="cidade"
          control={control}
          render={({ field }) => (
            <div className="space-y-2">
              <Label htmlFor="cidade" className="text-white">
                Cidade (opcional)
              </Label>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  updateStoreOnChange();
                }}
                disabled={loadingCities || cityOptions.length === 0}
              >
                <SelectTrigger id="cidade" className="bg-white text-foreground">
                  <SelectValue
                    placeholder={loadingCities ? "Carregando cidades..." : "Selecione sua cidade"}
                  />
                </SelectTrigger>
                <SelectContent 
                  position="popper" 
                  side="bottom" 
                  sideOffset={4}
                  avoidCollisions={false}
                  collisionPadding={0}
                >
                  {cityOptions.map((city) => (
                    <SelectItem key={city.value} value={city.value}>
                      {city.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.cidade?.message && (
                <p className="text-sm text-red-200">{errors.cidade.message}</p>
              )}
            </div>
          )}
        />

        <Controller
          name="bairro"
          control={control}
          render={({ field }) => (
            <div className="space-y-2">
              <Label htmlFor="bairro" className="text-white">
                Bairro (opcional)
              </Label>
              <ShadcnInput
                id="bairro"
                placeholder="Digite o bairro"
                value={field.value || ""}
                onChange={(e) => {
                  field.onChange(e.target.value);
                  updateStoreOnChange();
                }}
              />
              {errors.bairro?.message && (
                <p className="text-sm text-red-200">{errors.bairro.message}</p>
              )}
            </div>
          )}
        />

        <Controller
          name="logradouro"
          control={control}
          render={({ field }) => (
            <div className="space-y-2">
              <Label htmlFor="logradouro" className="text-white">
                Logradouro (opcional)
              </Label>
              <ShadcnInput
                id="logradouro"
                placeholder="Nome da rua/avenida"
                value={field.value || ""}
                onChange={(e) => {
                  field.onChange(e.target.value);
                  updateStoreOnChange();
                }}
              />
              {errors.logradouro?.message && (
                <p className="text-sm text-red-200">{errors.logradouro.message}</p>
              )}
            </div>
          )}
        />

        <div className="space-y-2">
          <Label htmlFor="numero" className="text-white">
            Número da residência (opcional)
          </Label>
          <ShadcnInput
            id="numero"
            type="text"
            value={numeroResidencia}
            placeholder="N° da residência"
            onChange={(e) => handleNumeroChange(e.target.value)}
            className="bg-white text-foreground"
          />
        </div>
      </S.ContentBody>

      <S.ContentFooter>
        <ButtonPersonalizado
          title="Continuar"
          onPress={onSubmit}
          style={{ marginBottom: "20px" }}
        ></ButtonPersonalizado>

        <ButtonPersonalizado
          title="Pular"
          onPress={handleSkip}
          style={{ marginBottom: "20px" }}
        ></ButtonPersonalizado>
      </S.ContentFooter>
    </>
  );
}
