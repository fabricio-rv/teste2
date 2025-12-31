// import { useCallback, useEffect, useMemo, useState } from "react";
// import { IoIosCheckmark } from "react-icons/io";
// import type { IPagesRegister } from "../../../pages/register/Register";
// import { httpClientInstance } from "../../../services/httpClientInstance";
// import { type Plano, PlanosService } from "../../../services/register/PlanosService";
// import persistenceService from "../../../services/register/persistenceService";
// import { RastreioUsuarioService } from "../../../services/register/rastreioUsuarioService";
// import useRegisterStore from "../../../store/registes";
// import { formatNumeroCelular } from "../../../utils/validarNumeroCelular";
// import * as S from "./styles";

// type PlanosProps = {
//   nextPage: (page_id: IPagesRegister) => void;
//   onRegistrationComplete?: () => void;
// };

// export default function Planos({ nextPage }: PlanosProps) {
//   const [selectedPlan, setSelectedPlan] = useState<Plano | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [listaDePlanos, setListaDePlanos] = useState<Plano[]>([]);
//   const rastreioUsuarioService = new RastreioUsuarioService(httpClientInstance);
//   const storeData = useRegisterStore.getState().getDadosCompletos();
//   const planosService = useMemo(() => new PlanosService(httpClientInstance), []);

//   const loadSavedData = useCallback(async () => {
//     try {
//       const buscarPlanos = async () => {
//         try {
//           const resposta = await planosService.exec();
//           setListaDePlanos(resposta.data);

//           const savedProgress = await persistenceService.loadProgress();

//           if (savedProgress?.formData.planos?.planoSelecionado) {
//             const planoSalvo = savedProgress.formData.planos.planoSelecionado;
//             const planoSelecionado = resposta.data.find((plano) => plano.id === planoSalvo.planoId);

//             if (planoSelecionado) {
//               setSelectedPlan(planoSelecionado);
//               useRegisterStore.getState().setPlano(planoSalvo);
//             }
//           } else {
//             const storePlano = useRegisterStore.getState().plano;
//             if (storePlano?.planoId) {
//               const planoSelecionado = resposta.data.find(
//                 (plano) => plano.id === storePlano.planoId,
//               );
//               if (planoSelecionado) {
//                 setSelectedPlan(planoSelecionado);
//               }
//             }
//           }
//         } catch (error) {
//           console.error("Erro ao buscar planos:", error);
//         }
//       };

//       buscarPlanos();
//     } catch (error) {
//       console.error("Erro ao carregar dados salvos do Planos:", error);
//     }
//   }, [planosService]);

//   const saveCurrentData = useCallback(async () => {
//     try {
//       if (selectedPlan) {
//         const planoData = {
//           planoSelecionado: {
//             priceStripeId: selectedPlan.prices[0]?.priceIdStripe || "",
//             planoId: selectedPlan.id,
//             priceId: selectedPlan.prices[0]?.id || 0,
//             nome: selectedPlan.nome,
//             preco: selectedPlan.prices[0]?.preco || 0,
//           },
//         };

//         const currentProgress = (await persistenceService.loadProgress()) || {
//           currentPage: "planos",
//           formData: {},
//           timestamp: Date.now(),
//         };

//         const updatedProgress = {
//           ...currentProgress,
//           formData: {
//             ...currentProgress.formData,
//             planos: planoData,
//           },
//           timestamp: Date.now(),
//         };

//         await persistenceService.saveProgress(updatedProgress);
//       }
//     } catch (error) {
//       console.error("Erro ao salvar dados do Planos:", error);
//     }
//   }, [selectedPlan]);

//   useEffect(() => {
//     loadSavedData();
//   }, [loadSavedData]);

//   useEffect(() => {
//     if (selectedPlan) {
//       saveCurrentData();
//     }
//   }, [selectedPlan, saveCurrentData]);

//   useEffect(() => {
//     return () => {
//       saveCurrentData();
//     };
//   }, [saveCurrentData]);

//   const enviarDadosParaServidor = async () => {
//     try {
//       const phoneNumberFormatted = formatNumeroCelular(storeData.phoneNumber);

//       const dadosParaEnviar = {
//         nome: storeData.fullName,
//         email: storeData.email,
//         contato: phoneNumberFormatted,
//         tela: "2",
//         dataRastreio: new Date(),
//         cidade: storeData.endereco.cidade,
//         estado: storeData.endereco.estado,
//       };

//       await rastreioUsuarioService.exec(dadosParaEnviar);

//       return true;
//     } catch (error) {
//       console.error("Erro ao enviar dados para o servidor:", error);
//       throw error;
//     }
//   };

//   async function handleSelectPlan(plan: Plano) {
//     if (loading) return;

//     setLoading(true);
//     setSelectedPlan(plan);

//     try {
//       const planoData = {
//         priceStripeId: plan.prices[0]?.priceIdStripe || "",
//         planoId: plan.prices[0]?.planoId || plan.id,
//         priceId: plan.prices[0]?.id || 0,
//         nome: plan.nome as "Lybber Gestor" | "Lybber Pro" | "Lybber Global",
//         preco: plan.prices[0]?.preco || 0,
//       };

//       useRegisterStore.getState().setPlano(planoData);

//       await saveCurrentData();

//       await enviarDadosParaServidor();

//       setTimeout(() => {
//         setLoading(false);
//         nextPage("pagamentoDoPlano");
//       }, 1000);
//     } catch (error) {
//       console.error("Erro ao processar plano:", error);
//       setLoading(false);
//       alert("Erro ao selecionar o plano. Tente novamente.");
//     }
//   }

//   const formatCurrency = (value: number) => {
//     return value.toLocaleString("pt-BR", {
//       style: "currency",
//       currency: "BRL",
//       minimumFractionDigits: 2,
//     });
//   };

//   return (
//     <>
//       <S.ContentHeader>
//         <S.HeaderTop />
//         <S.Title>Escolha seu plano!</S.Title>
//       </S.ContentHeader>

//       <S.ContentBody>
//         <S.PlansContainer>
//           {listaDePlanos.map((plano: Plano) => {
//             const isSelected = selectedPlan?.id === plano.id;

//             return (
//               <S.PlanCard key={plano.id} selected={isSelected}>
//                 <S.PlanHeader>
//                   <S.PlanTitle>{plano.nome}</S.PlanTitle>
//                   <S.PlanSubtitle>{plano.descricao}</S.PlanSubtitle>
//                 </S.PlanHeader>

//                 <S.PlanPrice>
//                   <S.PriceContainer>
//                     <S.PlanPriceValue>
//                       {plano.prices && plano.prices.length > 0
//                         ? formatCurrency(plano.prices[0].preco)
//                         : formatCurrency(0)}
//                     </S.PlanPriceValue>
//                     <S.PlanPriceMonth>/mês</S.PlanPriceMonth>
//                   </S.PriceContainer>
//                 </S.PlanPrice>

//                 <S.PlanFeatures>
//                   {plano.spans.map((feature: string) => (
//                     <S.FeatureItem key={`${plano.id}-${feature}`}>
//                       <IoIosCheckmark size={16} color="#22c55e" />
//                       <S.FeatureText>{feature}</S.FeatureText>
//                     </S.FeatureItem>
//                   ))}
//                 </S.PlanFeatures>

//                 <S.SelectButton
//                   selected={isSelected}
//                   onClick={() => handleSelectPlan(plano)}
//                   disabled={loading}
//                 >
//                   {loading && isSelected ? (
//                     <div>Carregando...</div>
//                   ) : (
//                     <S.ButtonText>{isSelected ? "Selecionado" : "Selecionar"}</S.ButtonText>
//                   )}
//                 </S.SelectButton>
//               </S.PlanCard>
//             );
//           })}
//         </S.PlansContainer>
//       </S.ContentBody>
//     </>
//   );
// }

import { useEffect, useMemo, useState } from "react";
import { IoIosCheckmark } from "react-icons/io";
import type { IPagesRegister } from "../../../pages/register/Register";
import persistenceService from "../../../services/register/persistenceService";
import { RastreioUsuarioService } from "../../../services/register/rastreioUsuarioService";
import useRegisterStore from "../../../store/registes";
import { formatNumeroCelular } from "../../../utils/validarNumeroCelular";
import * as S from "./styles";
import { usePlanos, type Plano } from "@/services/api/hooks/plano/usePlanos";
import { httpClientInstance } from "@/services/httpClientInstance";

type PlanosProps = {
  nextPage: (page_id: IPagesRegister) => void;
};

export default function Planos({ nextPage }: PlanosProps) {
  const [selectedPlan, setSelectedPlan] = useState<Plano | null>(null);
  const [loading, setLoading] = useState(false);

  const storeData = useRegisterStore.getState().getDadosCompletos();
  const rastreioUsuarioService = new RastreioUsuarioService(httpClientInstance);

  // 🔹 React Query
  const { data: planosData, isLoading, error } = usePlanos();

  // 🔹 Lista derivada (segura)
  const listaDePlanos = useMemo(() => {
    return planosData?.data ?? [];
  }, [planosData]);

  // 🔹 Recupera plano salvo
  useEffect(() => {
    if (!planosData) return;

    Promise.resolve(persistenceService.loadProgress()).then((savedProgress) => {
      const planoSalvo = savedProgress?.formData?.planos?.planoSelecionado;

      if (planoSalvo) {
        const encontrado = planosData.data.find(
          (plano) => plano.id === planoSalvo.planoId,
        );

        if (encontrado) {
          setSelectedPlan(encontrado);
          useRegisterStore.getState().setPlano(planoSalvo);
        }
      }
    });
  }, [planosData]);

  // 🔹 Salva progresso
  useEffect(() => {
    if (!selectedPlan) return;

    const planoData = {
      planoSelecionado: {
        priceStripeId: selectedPlan.prices[0]?.priceIdStripe || "",
        planoId: selectedPlan.id,
        priceId: selectedPlan.prices[0]?.id || 0,
        nome: selectedPlan.nome,
        preco: selectedPlan.prices[0]?.preco || 0,
      },
    };

    persistenceService.saveProgress({
      currentPage: "planos",
      formData: { planos: planoData },
      timestamp: Date.now(),
    });
  }, [selectedPlan]);

  async function enviarDadosParaServidor() {
    const phoneNumberFormatted = formatNumeroCelular(storeData.phoneNumber);

    await rastreioUsuarioService.exec({
      nome: storeData.fullName,
      email: storeData.email,
      contato: phoneNumberFormatted,
      tela: "2",
      dataRastreio: new Date(),
      cidade: storeData.endereco.cidade,
      estado: storeData.endereco.estado,
    });
  }

  async function handleSelectPlan(plan: Plano) {
    if (loading) return;

    setLoading(true);
    setSelectedPlan(plan);

    try {
      useRegisterStore.getState().setPlano({
        priceStripeId: plan.prices[0]?.priceIdStripe || "",
        planoId: plan.id,
        priceId: plan.prices[0]?.id || 0,
        nome: plan.nome as "Lybber Gestor" | "Lybber Pro" | "Lybber Global",
        preco: plan.prices[0]?.preco || 0,
      });

      await enviarDadosParaServidor();

      setTimeout(() => {
        setLoading(false);
        nextPage("pagamentoDoPlano");
      }, 800);
    } catch (err) {
      console.error(err);
      setLoading(false);
      alert("Erro ao selecionar plano");
    }
  }

  const formatCurrency = (value: number) =>
    value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  // 🔹 Estados globais
  if (isLoading) return <div>Carregando planos...</div>;
  if (error) return <div>Erro ao carregar planos</div>;

  return (
    <>
      <S.ContentHeader>
        <S.HeaderTop />
        <S.Title>Escolha seu plano!</S.Title>
      </S.ContentHeader>

      <S.ContentBody>
        <S.PlansContainer>
          {listaDePlanos.map((plano) => {
            const isSelected = selectedPlan?.id === plano.id;

            return (
              <S.PlanCard key={plano.id} selected={isSelected}>
                <S.PlanHeader>
                  <S.PlanTitle>{plano.nome}</S.PlanTitle>
                  <S.PlanSubtitle>{plano.descricao}</S.PlanSubtitle>
                </S.PlanHeader>

                <S.PlanPrice>
                  <S.PriceContainer>
                    <S.PlanPriceValue>
                      {formatCurrency(plano.prices?.[0]?.preco ?? 0)}
                    </S.PlanPriceValue>
                    <S.PlanPriceMonth>/mês</S.PlanPriceMonth>
                  </S.PriceContainer>
                </S.PlanPrice>

                <S.PlanFeatures>
                  {plano.spans.map((feature) => (
                    <S.FeatureItem key={feature}>
                      <IoIosCheckmark size={16} color="#22c55e" />
                      <S.FeatureText>{feature}</S.FeatureText>
                    </S.FeatureItem>
                  ))}
                </S.PlanFeatures>

                <S.SelectButton
                  selected={isSelected}
                  onClick={() => handleSelectPlan(plano)}
                  disabled={loading}
                >
                  {loading && isSelected ? (
                    <div>Carregando...</div>
                  ) : (
                    <S.ButtonText>
                      {isSelected ? "Selecionado" : "Selecionar"}
                    </S.ButtonText>
                  )}
                </S.SelectButton>
              </S.PlanCard>
            );
          })}
        </S.PlansContainer>
      </S.ContentBody>
    </>
  );
}
