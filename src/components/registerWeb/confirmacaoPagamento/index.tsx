import { ContentHeader, Title } from "./styles";
import { ContentBody, SuccessIconContainer, SuccessMessage } from "./styles";

function LoadingSpinner({ size = "large", color = "#1DC18B" }: { size?: "small" | "large"; color?: string }) {
   const spinnerSize = size === "large" ? "40px" : "20px";

   return (
      <div
         style={{
            width: spinnerSize,
            height: spinnerSize,
            border: `4px solid ${color}20`,
            borderTop: `4px solid ${color}`,
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
         }}
      />
   );
}


export function ProcessandoPagamento() {
   return (
      <>
         <ContentHeader>
            <Title>Aguarde enquanto processamos seu pagamento!</Title>
         </ContentHeader>

         <ContentBody>
            <LoadingSpinner size="large" color="#1DC18B" />
            <SuccessMessage>
               Após a confirmação do pagamento você será direcionado para a próxima tela.
            </SuccessMessage>
         </ContentBody>
      </>
   );
}

interface ConfirmacaoPagamentoProps {
   email: string;
}

export function ConfirmacaoPagamento({ email }: ConfirmacaoPagamentoProps) {
   return (
      <>
         <ContentHeader>
            <Title>Pagamento Confirmado!</Title>
         </ContentHeader>

         <ContentBody>
            <SuccessIconContainer>
               <div style={{
                  width: "100px",
                  height: "100px",
                  backgroundColor: "#12A454",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontSize: "48px",
                  fontWeight: "bold"
               }}>
                  ✓
               </div>
            </SuccessIconContainer>
            <SuccessMessage>
               Obrigado por sua assinatura! Enviamos um e-mail para {email} com sua senha temporária.
            </SuccessMessage>
         </ContentBody>
      </>
   );
}