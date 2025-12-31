import { useNavigate } from "@tanstack/react-router";
import { BadgeCheck, CheckCircle2, FileText, LogOut, Mail, ShieldCheck, Wallet } from "lucide-react";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSessionStore } from "@/store/session";
import { RegisterState } from "@/utils/enums";


const PLAN_LABEL: Record<string, string> = {
  "1": "Plano Gestor",
  "2": "Plano Pro",
  "3": "Plano Global",
};

export default function Dashboard() {
  const session = useSessionStore((state) => state.session);
  const clearSession = useSessionStore((state) => state.clearSession);
  const navigate = useNavigate();

  const statusBadge = useMemo(() => {
    if (session?.estadoRegistro === RegisterState.Completado) {
      return { label: "Conta ativa", variant: "success" as const };
    }
    return { label: "Status desconhecido", variant: "secondary" as const };
  }, [session?.estadoRegistro]);

  const planLabel = PLAN_LABEL[session?.subscriptionPlan ?? ""] ?? "Plano não identificado";

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <div className="container mx-auto px-4 py-10 space-y-8">
        <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Estado do cadastro: {statusBadge.label}</p>
            <h1 className="text-3xl font-bold leading-tight">
              Bem-vindo, {session?.nome ?? "Usuário"}
            </h1>
            <p className="text-muted-foreground">
              Sua conta está totalmente liberada. Aproveite todos os recursos.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge
              variant={statusBadge.variant === "success" ? "default" : "secondary"}
              className="px-4 py-2 text-sm"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" /> {statusBadge.label}
            </Badge>
            <Button variant="outline" size="sm" className="gap-2" onClick={handleLogout}>
              <LogOut className="h-4 w-4" /> Sair
            </Button>
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            title="Plano"
            icon={<BadgeCheck className="h-5 w-5 text-primary" />}
            value={planLabel}
            description={`ID assinatura: ${session?.assinaturaId ?? "-"}`}
          />
          <InfoCard
            title="Faturamento"
            icon={<Wallet className="h-5 w-5 text-primary" />}
            value={
              session?.faturamento != null
                ? `R$ ${session.faturamento.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
                : "-"
            }
            description={`Notas emitidas: ${session?.notas ?? 0}`}
          />
          <InfoCard
            title="Situação"
            icon={<ShieldCheck className="h-5 w-5 text-primary" />}
            value={session?.empresaCadastrada ? "Empresa cadastrada" : "Empresa pendente"}
            description={
              session?.certificadoCadastrado
                ? "Certificado digital cadastrado"
                : "Certificado pendente"
            }
          />
        </div>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Ações rápidas</CardTitle>
            <CardDescription>Operações disponíveis para sua conta</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button
                onClick={() => navigate({ to: "/nota-fiscal/emitir" })}
                size="lg"
                className="gap-3 px-6 py-6 h-auto"
              >
                <FileText className="h-6 w-6" />
                <div className="text-left">
                  <div className="font-semibold text-lg">Emitir nota fiscal</div>
                  <div className="text-sm font-normal opacity-90">
                    Emita uma nova nota fiscal
                  </div>
                </div>
              </Button>

              {/* adicionar mais botões aqui futuramente */}
             
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Dados do usuário</CardTitle>
            <CardDescription>Informações retornadas no login</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Nome" value={session?.nome} />
              <Field
                label="E-mail"
                value={session?.email}
                icon={<Mail className="h-4 w-4 text-primary" />}
              />
              <Field label="ID usuário" value={session?.id} />
              <Field label="Customer ID" value={session?.customerId} />
              <Field label="Estado registro" value={session?.estadoRegistro} />
              <Field label="User state" value={session?.userState} />
              <Field label="Assinatura ID" value={session?.assinaturaId} />
              <Field label="Plano (código)" value={session?.subscriptionPlan} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  function handleLogout() {
    clearSession();
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    navigate({ to: "/auth/login" });
  }
}

type InfoCardProps = {
  title: string;
  value: string;
  description?: string;
  icon: React.ReactNode;
};

function InfoCard({ title, value, description, icon }: InfoCardProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="flex-row items-center gap-3">
        <div className="rounded-md bg-primary/10 p-2 text-primary">{icon}</div>
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-xl font-semibold text-foreground">{value}</p>
      </CardContent>
    </Card>
  );
}

type FieldProps = {
  label: string;
  value: string | number | boolean | undefined | null;
  icon?: React.ReactNode;
};

function Field({ label, value, icon }: FieldProps) {
  return (
    <div className="flex items-start gap-2">
      {icon && <span className="mt-0.5 text-muted-foreground">{icon}</span>}
      <div>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="text-sm text-foreground">
          {value === undefined || value === null ? "-" : String(value)}
        </p>
      </div>
    </div>
  );
}
