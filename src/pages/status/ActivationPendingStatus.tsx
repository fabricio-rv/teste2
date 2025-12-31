import { Link, useNavigate } from "@tanstack/react-router";
import { Building2, LogOut, Repeat2, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useSessionStore } from "@/store/session";
import Checkbox from "@/utils/checkbox";

export default function ActivationPendingStatus() {
  const clearSession = useSessionStore((s) => s.clearSession);
  const navigate = useNavigate();
  const [emailMarketing, setEmailMarketing] = useState(false);
  const [simplesNacional, setSimplesNacional] = useState(false);
  const [termosCondicoes, setTermosCondicoes] = useState(false);

  const allTermsAccepted = emailMarketing && simplesNacional && termosCondicoes;

  useEffect(() => {
    toast.info("Sua conta ainda não está ativa. Complete o cadastro para continuar.", {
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
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-wide">Quase lá</span>
            </div>
            <CardTitle className="text-3xl">Ative sua conta</CardTitle>
            <CardDescription>
              Escolha como quer continuar: abrir uma nova empresa ou trocar de contador.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <StatusItem
                icon={<Building2 className="h-5 w-5 text-primary" />}
                title="Abrir nova empresa"
                description="Inicie o fluxo de abertura com os dados necessários para criar sua empresa."
              />
              <StatusItem
                icon={<Repeat2 className="h-5 w-5 text-primary" />}
                title="Trocar contador"
                description="Traga sua contabilidade para a Lybber enviando dados e documentos da empresa."
              />
            </div>

            <Separator />

            <div className="space-y-3">
              <p className="text-sm font-medium text-foreground">Termos de consentimento</p>
              <div className="space-y-3">
                <Checkbox checked={emailMarketing} onChange={setEmailMarketing}>
                  Autorizo e-mail marketing
                </Checkbox>
                <Checkbox checked={simplesNacional} onChange={setSimplesNacional}>
                  Empresa optante pelo Simples Nacional
                </Checkbox>
                <Checkbox checked={termosCondicoes} onChange={setTermosCondicoes}>
                  Aceito os Termos e Condições
                </Checkbox>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              {allTermsAccepted ? (
                <>
                  <Button variant="outline" asChild className="w-full sm:w-auto">
                    <Link to="/company" search={{ flow: "abrir-empresa" }}>
                      Abrir nova empresa
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="w-full sm:w-auto">
                    <Link to="/company" search={{ flow: "trocar-contador" }}>
                      Trocar contador
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" disabled className="w-full sm:w-auto">
                    Abrir nova empresa
                  </Button>
                  <Button variant="outline" disabled className="w-full sm:w-auto">
                    Trocar contador
                  </Button>
                </>
              )}
              <Button asChild className="w-full sm:w-auto">
                <a href="https://wa.me/11966998666" target="_blank" rel="noreferrer">
                  Falar com suporte
                </a>
              </Button>
              <Button variant="ghost" className="w-full sm:w-auto gap-2" onClick={handleLogout}>
                <LogOut className="h-4 w-4" /> Sair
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
