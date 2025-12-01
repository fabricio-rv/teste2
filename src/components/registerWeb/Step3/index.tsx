import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import lybber from "../../../assets/LogoLarge.png";
import { ButtonPersonalizado } from "../../../components/button/ButtonPersonalizado/ButtonPersonalizado";
import InputSelect from "../../../components/input/inputSelect";
import { httpClientInstance } from "../../../services/httpClientInstance";
import { City, ListMunicipiosProlaboreService } from "../../../services/register/ListMunicipiosProlaboreService";
import persistenceService from "../../../services/register/persistenceService";
import { SearchAddressService } from "../../../services/register/searchAddressService";
import registerStore from "../../../store/registes";
import { estadosDoBrasil } from "../../../utils/consts";
import { maskZipCode } from "../../../utils/format/zipCode";
import Input from "../../input/inputText";
import { Step3FormData, step3Schema } from "../Step3/schemas";
import * as S from "./styles";
import { IPagesRegisterWeb } from "@/pages/registerWeb/RegisterWeb";


interface Step3Props {
   nextPage: (page_id: IPagesRegisterWeb) => void;
   onRegistrationComplete?: () => void;
}

export default function Step3({ nextPage }: Step3Props) {
   const searchAddressService = new SearchAddressService(httpClientInstance);
   const listMunicipiosProlaboreService = new ListMunicipiosProlaboreService();
   const [loading, setLoading] = useState(false);
   const [loadingCities, setLoadingCities] = useState(false);
   const [cities, setCities] = useState<City[]>([]);
   const [numeroResidencia, setNumeroResidencia] = useState("");
   const { endereco, setEndereco, getDadosCompletos } = registerStore();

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

   useEffect(() => {
      loadSavedData();
   }, []);

   useEffect(() => {
      if (watchedEstado && watchedEstado.trim() !== "" && watchedEstado.length === 2) {
         handleSearchCities(watchedEstado);
      } else {
         setCities([]);
         setValue("cidade", "");
      }
   }, [watchedEstado]);

   useEffect(() => {
      const subscription = watch(() => {
         saveCurrentData();
      });
      return () => subscription.unsubscribe();
   }, [watch, numeroResidencia]);

   const handleSearchCities = async (uf: string): Promise<void> => {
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
         console.error(error)
         setCities([]);
      } finally {
         setLoadingCities(false);
      }
   };

   const loadSavedData = async () => {
      try {
         const savedProgress = await persistenceService.loadProgress();

         if (savedProgress?.formData.step3) {
            const { cep, estado, cidade, bairro, logradouro, numero } = savedProgress.formData.step3;

            if (cep) setValue('cep', maskZipCode(cep));
            if (estado) {
               setValue('estado', estado);
               if (estado.length === 2) {
                  handleSearchCities(estado);
               }
            }
            if (cidade) setValue('cidade', cidade);
            if (bairro) setValue('bairro', bairro);
            if (logradouro) setValue('logradouro', logradouro);
            if (numero) setNumeroResidencia(numero);

            setEndereco({
               cep: cep || '',
               estado: estado || '',
               cidade: cidade || '',
               bairro: bairro || '',
               logradouro: logradouro || '',
               numero: numero || '',
            });
         }
      } catch (error) {
         console.error('Erro ao carregar dados salvos do Step3:', error);
      }
   };

   const saveCurrentData = async () => {
      try {
         const formData = getDadosCompletos();
         const currentFormValues = getValues();

         const step3Data = {
            cep: currentFormValues.cep ? currentFormValues.cep.replace(/[^0-9]/g, "") : formData.endereco.cep,
            estado: currentFormValues.estado || formData.endereco.estado,
            cidade: currentFormValues.cidade || formData.endereco.cidade,
            bairro: currentFormValues.bairro || formData.endereco.bairro,
            logradouro: currentFormValues.logradouro || formData.endereco.logradouro,
            numero: numeroResidencia || formData.endereco.numero,
         };

         const currentProgress = await persistenceService.loadProgress() || {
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
         console.error('Erro ao salvar dados do Step3:', error);
      }
   };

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

            setTimeout(saveCurrentData, 200);

         } catch (error) {
            setError("cep", { message: error instanceof Error ? error.message : "Erro ao buscar CEP" });
            console.error(error)
         } finally {
            setLoading(false);
         }
      }
   };

   const converterEstadoParaSigla = (nomeEstado: string | undefined): string => {
      if (!nomeEstado) return '';

      const estadosMap: { [key: string]: string } = {
         'Acre': 'AC',
         'Alagoas': 'AL',
         'Amapá': 'AP',
         'Amazonas': 'AM',
         'Bahia': 'BA',
         'Ceará': 'CE',
         'Distrito Federal': 'DF',
         'Espírito Santo': 'ES',
         'Goiás': 'GO',
         'Maranhão': 'MA',
         'Mato Grosso': 'MT',
         'Mato Grosso do Sul': 'MS',
         'Minas Gerais': 'MG',
         'Pará': 'PA',
         'Paraíba': 'PB',
         'Paraná': 'PR',
         'Pernambuco': 'PE',
         'Piauí': 'PI',
         'Rio de Janeiro': 'RJ',
         'Rio Grande do Norte': 'RN',
         'Rio Grande do Sul': 'RS',
         'Rondônia': 'RO',
         'Roraima': 'RR',
         'Santa Catarina': 'SC',
         'São Paulo': 'SP',
         'Sergipe': 'SE',
         'Tocantins': 'TO'
      };

      return estadosMap[nomeEstado] || '';
   };

   const handleNumeroChange = (text: string) => {
      setNumeroResidencia(text);
      setTimeout(saveCurrentData, 100);
   };

   const updateStoreOnChange = () => {
      const currentValues = getValues();
      setEndereco({
         ...currentValues,
         cep: currentValues.cep ? currentValues.cep.replace(/[^0-9]/g, "") : "",
         numero: numeroResidencia,
      });
   };

   const cityOptions = cities.map(city => ({
      label: city.nome,
      value: city.nome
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

      saveCurrentData().then(() => {
         nextPage("step2");
      });
   };

   const onSubmit = () => {

      handleSubmit((data) => {
         const enderecoCompleto = {
            ...data,
            cep: data.cep ? data.cep.replace(/[^0-9]/g, "") : "",
            numero: numeroResidencia,
         };

         setEndereco(enderecoCompleto);

         saveCurrentData().then(() => {
            nextPage("step2");
         });
      })();
   };

   const onSubmitToGoBack = () => {
      saveCurrentData().then(() => {
         nextPage("step1");
      });
   };

   return (
      <>
         <S.ContentHeader>
            <S.HeaderTop>
               <S.LogoToGoBack onClick={onSubmitToGoBack}>
                  <S.BackArrow>‹</S.BackArrow>
               </S.LogoToGoBack>

               <S.LogoContainer>
                  <S.LogoLybber src={lybber} alt="Lybber" />
               </S.LogoContainer>
            </S.HeaderTop>

            <S.Title>Mais alguns dados e finalizamos!</S.Title>
         </S.ContentHeader>

         <S.ContentBody>
            <Input
               label="CEP (opcional)"
               fieldName="cep"
               control={control}
               mask="zipCode"
               onChange={(e) => {
                  const numericText = e.target.value.replace(/[^0-9]/g, "");
                  handleChangeCep(numericText);
               }}
               onBlur={(e) => {
                  const cepValue = e.target.value?.replace(/[^0-9]/g, "") || "";
                  if (cepValue.length > 0 && cepValue.length !== 8) {
                     setError("cep", { message: "CEP deve conter 8 dígitos" });
                  }
               }}
               isLoading={loading}
               error={errors.cep?.message}
               placeholder="00000-000"
            />

            <InputSelect
               label="Estado (opcional)"
               fieldName="estado"
               data={estadosDoBrasil}
               control={control}
               error={errors.estado?.message}
               placeholder="Selecione seu estado"
               onChange={updateStoreOnChange}
            />

            <InputSelect
               label="Cidade (opcional)"
               fieldName="cidade"
               data={cityOptions}
               control={control}
               error={errors.cidade?.message}
               placeholder={loadingCities ? "Carregando cidades..." : "Selecione sua cidade"}
               onChange={updateStoreOnChange}
            />

            <Input
               label="Bairro (opcional)"
               fieldName="bairro"
               control={control}
               error={errors.bairro?.message}
               placeholder="Digite o bairro"
               onChange={updateStoreOnChange}
            />

            <Input
               label="Logradouro (opcional)"
               fieldName="logradouro"
               control={control}
               error={errors.logradouro?.message}
               placeholder="Nome da rua/avenida"
               onChange={updateStoreOnChange}
            />

            <S.InputGroup>
               <S.Label>
                  Número da residência (opcional)
               </S.Label>
               <S.Input
                  type="text"
                  value={numeroResidencia}
                  onChange={(e) => handleNumeroChange(e.target.value)}
                  placeholder="N° da residência"
               />
            </S.InputGroup>
         </S.ContentBody>

         <S.ContentFooter>
            <ButtonPersonalizado
               title="Continuar"
               onPress={onSubmit}
               style={{ marginBottom: "20px" }}
            >
            </ButtonPersonalizado>

            <ButtonPersonalizado
               title="Pular"
               onPress={handleSkip}
               style={{ marginBottom: "20px" }}
            >
            </ButtonPersonalizado>
         </S.ContentFooter>
      </>
   );
}
