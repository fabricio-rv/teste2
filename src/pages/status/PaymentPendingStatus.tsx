import { Link } from "@tanstack/react-router";
import { AlertCircle, CreditCard, ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function PaymentPendingStatus() {
  useEffect(() => {
    toast.warning("Pagamento pendente. Conclua para continuar.", {
      duration: 4000,
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <div className="container mx-auto flex min-h-screen items-center justify-center px-4 py-12">
        <Card className="w-full max-w-3xl shadow-lg border-border/80 bg-card/90">
          <CardHeader className="space-y-2">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-wide">
                Acesso bloqueado
              </span>
            </div>
            <CardTitle className="text-3xl">Pagamento pendente</CardTitle>
            <CardDescription>
              Precisamos confirmar o pagamento para liberar suas funcionalidades. Conclua o acerto
              ou fale com nosso suporte.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <StatusItem
                icon={<CreditCard className="h-5 w-5 text-primary" />}
                title="Conferindo a cobrança"
                description="Verifique se a fatura foi paga ou tente novamente com outro método."
              />
              <StatusItem
                icon={<ShieldCheck className="h-5 w-5 text-primary" />}
                title="Segurança primeiro"
                description="Pagamentos precisam ser validados antes de ativar os serviços."
              />
            </div>

            <Separator />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <Button variant="outline" asChild className="w-full sm:w-auto">
                <Link to="/auth/register">Ver opções de pagamento</Link>
              </Button>
              <Button asChild className="w-full sm:w-auto">
                <a href="https://wa.me/11966998666" target="_blank" rel="noreferrer">
                  Falar com suporte
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

type StatusItemProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
};

function StatusItem({ icon, title, description }: StatusItemProps) {
  return (
    <div className="rounded-lg border border-border/70 bg-muted/40 p-4">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
        {icon}
        {title}
      </div>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
