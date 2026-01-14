import { Link } from "@tanstack/react-router";
import { Ban, RefreshCw, Shield } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function SubscriptionCancelledStatus() {
  useEffect(() => {
    toast.info("Sua assinatura está cancelada. Reative para continuar.", { duration: 4000 });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <div className="container mx-auto flex min-h-screen items-center justify-center px-4 py-12">
        <Card className="w-full max-w-3xl shadow-lg border-border/80 bg-card/90">
          <CardHeader className="space-y-2">
            <div className="flex items-center gap-2 text-destructive">
              <Ban className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-wide">
                Acesso bloqueado
              </span>
            </div>
            <CardTitle className="text-3xl">Assinatura cancelada</CardTitle>
            <CardDescription>
              Reative seu plano para recuperar o acesso completo aos serviços da Lybber.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <StatusItem
                icon={<RefreshCw className="h-5 w-5 text-primary" />}
                title="Reativar assinatura"
                description="Escolha um plano e finalize o pagamento para voltar a usar a plataforma."
              />
              <StatusItem
                icon={<Shield className="h-5 w-5 text-primary" />}
                title="Dados preservados"
                description="Suas configurações ficam guardadas e serão restauradas após a reativação."
              />
            </div>

            <Separator />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <Button variant="outline" asChild className="w-full sm:w-auto">
                <Link to="/plano/reativar-plano">Ver planos</Link>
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
