import { useForm } from "react-hook-form";
import lybber from "../../../assets/LogoLarge.png";
import { ButtonPersonalizado } from "../../../components/button/ButtonPersonalizado/ButtonPersonalizado";
import persistenceService from "../../../services/register/persistenceService";
import useRegisterStore from "../../../store/registes";
import * as S from "./styles";
import { IPagesRegisterWeb } from "@/pages/registerWeb/RegisterWeb";


type AtividadeNaoRealizadaProps = {
   nextPage: (page_id: IPagesRegisterWeb) => void;
   onRegistrationComplete?: () => void;
};

export default function AtividadeNaoRealizada({ onRegistrationComplete, nextPage }: AtividadeNaoRealizadaProps) {

   const {
      handleSubmit,
   } = useForm({});

   const clearAllData = async () => {
      try {
         useRegisterStore.getState().clearStore();

         await persistenceService.clearProgress();

         onRegistrationComplete?.();

      } catch (error) {
         console.error('Erro ao limpar dados:', error);
      }
   };

   const onSubmit = async () => {
      await clearAllData();
      nextPage("step1");
   }

   return (
      <>
         <S.Container>
            <S.ContentHeader>
               <S.HeaderTop>
                  <S.LogoContainer>
                     <S.LogoLybber src={lybber} alt="Lybber" />
                  </S.LogoContainer>
               </S.HeaderTop>
            </S.ContentHeader>
            <S.Title>Sentimos muito!</S.Title>

            <S.Content>
               <S.CentralizedText>
                  Prezado(a) Sr.(a),{"\n\n"}

                  Agradecemos pelo seu interesse em fazer parte da plataforma Lybber.{"\n"}

                  Identificamos que a atividade que você exerce atualmente, ainda não possui suporte integral em nosso sistema. Esta situação é temporária e nossa equipe já está trabalhando para expandir nossa capacidade de atendimento.{"\n"}

                  Não se preocupe! Nossa equipe especializada entrará em contato com você o mais breve possível.{"\n"}

                  Agradecemos sua compreensão e paciência. Estamos comprometidos em oferecer a melhor experiência possível e valorizamos sua confiança em nossos serviços.{"\n"}

                  Atenciosamente,{"\n"}
                  Equipe LYBBER
               </S.CentralizedText>
            </S.Content>

            <S.ContentFooter>
               <ButtonPersonalizado
                  title="Finalizar"
                  onPress={handleSubmit(onSubmit)}
                  style={{ marginBottom: 20 }}
               />
            </S.ContentFooter>
         </S.Container>
      </>
   );
}
