import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as S from "./styles";
import Step2 from "./registerBusiness/OpenBusiness/Step2";
import Step3 from "./registerBusiness/OpenBusiness/Step3";
import Step4 from "./registerBusiness/OpenBusiness/Step4";

const steps = {
   step2: Step2,
   step3: Step3,
   step4: Step4,
};

export type IOpenBusinessSteps = keyof typeof steps;

type OpenBusinessProps = {
   nextPage?: (page_id: string) => void;
   onRegistrationComplete?: () => void;
};

export default function OpenBusiness({ nextPage }: OpenBusinessProps) {
   const [step, setStep] = useState<IOpenBusinessSteps>("step2");
   const CurrentStep = steps[step];
   const nextStep = (step: IOpenBusinessSteps) => setStep(step);
   const stepArray = Object.keys(steps) as IOpenBusinessSteps[];
   const navigate = useNavigate();

   const handleBackPress = useCallback(() => {
      const currentIndex = stepArray.indexOf(step);
      if (currentIndex > 0) {
         setStep(stepArray[currentIndex - 1]);
      } else {
         if (nextPage) {
            nextPage("registerBusiness");
         } else {
            navigate("/register");
         }
      }
   }, [step, navigate, nextPage]);

   // Função para voltar para RegisterBusiness
   const handleBackToRegisterBusiness = () => {
      if (nextPage) {
         nextPage("registerBusisness");
      } else {
         navigate("/register-web");
      }
   };

   // Confirmação antes de voltar (similar ao Alert do React Native)
   const handleBackWithConfirmation = useCallback(() => {
      if (window.confirm("Você realmente quer voltar a página?")) {
         handleBackPress();
      }
   }, [handleBackPress]);

   useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
         if (event.key === "Escape") {
            handleBackWithConfirmation();
         }
      };

      // Prevenir saída da página sem confirmação
      const handleBeforeUnload = (event: BeforeUnloadEvent) => {
         event.preventDefault();
         event.returnValue = "";
      };

      window.addEventListener("keydown", handleKeyDown);
      window.addEventListener("beforeunload", handleBeforeUnload);

      return () => {
         window.removeEventListener("keydown", handleKeyDown);
         window.removeEventListener("beforeunload", handleBeforeUnload);
      };
   }, [handleBackWithConfirmation]);

   return (
      <>
         <S.Container>
            <CurrentStep nextStep={nextStep} onBack={handleBackToRegisterBusiness} />
         </S.Container>
      </>
   );
}