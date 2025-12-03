import { Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ContentBody, ContentHeader, SuccessIconContainer, SuccessMessage, Title } from "./styles";

function LoadingSpinner({ size = "large" }: { size?: "small" | "large" }) {
  const spinnerSize = size === "large" ? "h-12 w-12" : "h-6 w-6";

  return (
    <div className={`${spinnerSize} relative`}>
      <Loader2 className={`${spinnerSize} animate-spin text-primary`} />
    </div>
  );
}

export function ProcessandoPagamento() {
  return (
    <Card className="w-full max-w-md border-border/80 bg-card/95 backdrop-blur shadow-lg">
      <CardHeader className="space-y-2 text-center">
        <CardTitle className="text-2xl font-semibold text-foreground">
          Processando pagamento
        </CardTitle>
        <CardDescription className="text-base text-muted-foreground">
          Aguarde enquanto processamos seu pagamento...
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center space-y-6 py-6">
        <LoadingSpinner size="large" />
        <p className="text-center text-sm text-muted-foreground max-w-sm">
          Após a confirmação do pagamento você será direcionado para a próxima tela.
        </p>
      </CardContent>
    </Card>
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
          <div
            style={{
              width: "100px",
              height: "100px",
              backgroundColor: "#12A454",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: "48px",
              fontWeight: "bold",
            }}
          >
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
