import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, FileCheck, FileWarning, LogOut } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useSessionStore } from "@/store/session";

export default function DocumentationStatus() {
  const clearSession = useSessionStore((s) => s.clearSession);
  const navigate = useNavigate();

  useEffect(() => {
    toast.warning("Documentação em análise. O acesso está temporariamente bloqueado.", {
      duration: 4000,
    });
  }, []);

  const handleLogout = () => {
    clearSession();
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    navigate({ to: "/auth/login" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <div className="container mx-auto flex min-h-screen items-center justify-center px-4 py-12">
        <Card className="w-full max-w-3xl shadow-lg border-border/80 bg-card/90">
          <CardHeader className="space-y-2">
            <div className="flex items-center gap-2 text-amber-600">
              <AlertCircle className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-wide">Em análise</span>
            </div>
            <CardTitle className="text-3xl">Sua empresa está em análise</CardTitle>
            <CardDescription>
              Recebemos seus dados e estamos analisando. Após aprovação, seu acesso será liberado.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <StatusItem
                icon={<FileCheck className="h-5 w-5 text-primary" />}
                title="Análise em andamento"
                description="Nossa equipe está conferindo seus arquivos e dados cadastrais."
              />
              <StatusItem
                icon={<FileWarning className="h-5 w-5 text-primary" />}
                title="Pendente de ajuste"
                description="Se algo estiver faltando, entraremos em contato pelo e-mail cadastrado."
              />
            </div>

            <Separator />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <Button variant="outline" onClick={handleLogout} className="w-full sm:w-auto">
                <LogOut className="mr-2 h-4 w-4" />
                Sair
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
