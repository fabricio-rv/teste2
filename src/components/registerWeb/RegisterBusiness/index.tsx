import { useEffect, useState } from "react";
import lybber from "../../../assets/LogoLarge.png";
import { ButtonPersonalizado } from "../../../components/button/ButtonPersonalizado/ButtonPersonalizado";
import Checkbox from "../../../components/input/checkbox";
import * as S from "./styles";
import { IPagesRegisterWeb } from "@/pages/registerWeb/RegisterWeb";

type RegisterBusinessProps = {
   nextPage: (page_id: IPagesRegisterWeb) => void;
   onRegistrationComplete?: () => void;
};

export default function RegisterBusiness({ nextPage }: RegisterBusinessProps) {
   const [isEnabled, setIsEnabled] = useState(false);
   const [emailMarketing, setEmailMarketing] = useState(false);
   const [simplesNacional, setSimplesNacional] = useState(false);
   const [termosCondicoes, setTermosCondicoes] = useState(false);

   useEffect(() => {
      if (emailMarketing && simplesNacional && termosCondicoes) {
         setIsEnabled(true);
      } else {
         setIsEnabled(false);
      }
   }, [emailMarketing, simplesNacional, termosCondicoes]);

   const handleChangeAccountant = () => {
      nextPage("step1"); 
   };

   const handleOpenBusiness = () => {
      nextPage("openBusines"); 
   };

   return (
      <>
         <S.Container>
            <S.ContentHeader>
               <S.LogoToGoBack>
                  <S.LogoContainer>
                     <S.LogoLybber src={lybber} alt="Lybber Logo" />
                  </S.LogoContainer>
               </S.LogoToGoBack>
               <S.Title>O que você deseja fazer?</S.Title>
            </S.ContentHeader>

            <S.ContentBody >
               <ButtonPersonalizado
                  title="Abrir empresa"
                  variant="primary"
                  onPress={handleOpenBusiness}
                  disabled={!isEnabled}
                  style={{ marginBottom: 20 }}
               />
               <ButtonPersonalizado
                  title="Trocar de contador"
                  variant="primary"
                  onPress={handleChangeAccountant}
                  disabled={!isEnabled}
                  style={{ marginBottom: 40 }}
               />

               <S.ContentCheckBox>
                  <Checkbox
                     checked={emailMarketing}
                     onChange={setEmailMarketing}
                     variant="white"
                  >
                     Autorizo e-mail marketing
                  </Checkbox>
                  <Checkbox
                     checked={simplesNacional}
                     onChange={setSimplesNacional}
                     variant="white"
                  >
                     Empresa optante pelo <strong>Simples Nacional</strong>
                  </Checkbox>
                  <Checkbox
                     checked={termosCondicoes}
                     onChange={setTermosCondicoes}
                     variant="white"
                  >
                     Aceito os Termos e Condições
                  </Checkbox>
               </S.ContentCheckBox>
            </S.ContentBody>
         </S.Container>
      </>
   );
}