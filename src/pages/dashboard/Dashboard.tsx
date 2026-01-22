import { useNavigate } from "@tanstack/react-router";
import {
  BadgeCheck,
  Building,
  CheckCircle2,
  ChevronRight,
  FileText,
  LogOut,
  Mail,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  type CompanySocioDTO,
  GetUserCompanyService,
} from "@/services/api/nota-fiscal/get-user-company.service";
import { SociosProLaboreService } from "@/services/api/pro-labore/SociosProLaboreService";
import { useSessionStore } from "@/store/session";
import { RegisterState } from "@/utils/enums";
import { DashboardActions } from "./action/Actions";

const PLAN_LABEL: Record<string, string> = {
  "1": "Plano Gestor",
  "2": "Plano Pro",
  "3": "Plano Global",
};

type SocioReal = {
  nome: string;
  id: number;
  [key: string]: unknown;
};

export default function Dashboard() {
  const session = useSessionStore((state) => state.session);
  const clearSession = useSessionStore((state) => state.clearSession);
  const navigate = useNavigate();
  const getUserCompanyService = new GetUserCompanyService();
  const sociosProLaboreService = new SociosProLaboreService();
  const [companyData, setCompanyData] = useState<CompanySocioDTO | null>(null);
  const [loadingCompany, setLoadingCompany] = useState(false);
  const [companyError, setCompanyError] = useState<string | null>(null);
  const [socios, setSocios] = useState<SocioReal[]>([]);

  const statusBadge = useMemo(() => {
    if (session?.estadoRegistro === RegisterState.Completado) {
      return { label: "Conta ativa", variant: "success" as const };
    }
    return { label: "Status desconhecido", variant: "secondary" as const };
  }, [session?.estadoRegistro]);

  const planLabel = PLAN_LABEL[session?.subscriptionPlan ?? ""] ?? "Plano não identificado";

  const handleNavigate = (path: string) => {
    navigate({ to: path });
  };

  useEffect(() => {
    const fetchCompanyData = async () => {
      if (!session?.id) return;

      try {
        setLoadingCompany(true);
        setCompanyError(null);
        const data = await getUserCompanyService.exec();
        setCompanyData(data);
        const sociosResult = await sociosProLaboreService.exec();
        setSocios(sociosResult as unknown as SocioReal[]);
      } catch (error) {
        console.error("Erro ao buscar dados da empresa:", error);
        setCompanyError("Erro ao carregar dados da empresa");
      } finally {
        setLoadingCompany(false);
      }
    };

    fetchCompanyData();
  }, [session?.id, getUserCompanyService.exec, sociosProLaboreService.exec]);

  const formatDocument = (doc: string | undefined) => {
    if (!doc) return "-";
    if (doc.length === 11) {
      return doc.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    } else if (doc.length === 14) {
      return doc.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    }
    return doc;
  };

  const handleLogout = () => {
    clearSession();
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    navigate({ to: "/auth/login" });
  };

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
            onClick={() => handleNavigate("/plano/meu-plano/")}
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
            <CardTitle>Ações</CardTitle>
            <CardDescription>Operações disponíveis para sua conta</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <DashboardActions onNavigate={handleNavigate} />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Dados da empresa</CardTitle>
                <CardDescription>Informações da empresa vinculada à sua conta</CardDescription>
              </div>
              {loadingCompany && (
                <Badge variant="outline" className="animate-pulse">
                  Carregando...
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {companyError ? (
              <div className="text-center py-6 text-destructive">
                <p>{companyError}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => window.location.reload()}
                >
                  Tentar novamente
                </Button>
              </div>
            ) : loadingCompany ? (
              <div className="text-center py-6">
                <p className="text-muted-foreground">Carregando dados da empresa...</p>
              </div>
            ) : companyData ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Field
                  label="Razão Social"
                  value={companyData.razaoSocial}
                  icon={<Building className="h-4 w-4 text-primary" />}
                />
                <Field
                  label="CNPJ"
                  value={formatDocument(companyData.cnpj)}
                  icon={<FileText className="h-4 w-4 text-primary" />}
                />
                <Field
                  label="Email"
                  value={companyData.email}
                  icon={<Mail className="h-4 w-4 text-primary" />}
                />
                {socios?.map((nome) => (
                  <Field
                    key={nome.id}
                    label="Sócio"
                    value={nome.nome}
                    icon={<Mail className="h-4 w-4 text-primary" />}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <p>Nenhuma empresa cadastrada encontrada.</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => handleNavigate("/empresa/cadastro")}
                >
                  Cadastrar empresa
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

type InfoCardProps = {
  title: string;
  value: string;
  description?: string;
  icon: React.ReactNode;
  onClick?: () => void;
};

function InfoCard({ title, value, description, icon, onClick }: InfoCardProps) {
  return (
    <Card
      className={`shadow-sm transition-shadow ${onClick ? "cursor-pointer hover:shadow-md hover:bg-accent/5" : ""}`}
      onClick={onClick}
    >
      <CardHeader className="flex-row items-center gap-3">
        <div className="rounded-md bg-primary/10 p-2 text-primary">{icon}</div>
        <div className="flex-1">
          <CardTitle className="text-base">{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {onClick && <ChevronRight className="h-5 w-5 text-muted-foreground" />}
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
