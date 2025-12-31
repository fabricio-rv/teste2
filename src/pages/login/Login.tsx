import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Lock, Mail } from "lucide-react";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Logo from "@/assets/LogoLarge.png";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { AuthService } from "@/services/api/auth/AuthService";
import { httpClientInstance } from "@/services/httpClientInstance";
import { IpService } from "@/services/ip/IpService";
import { useSessionStore } from "@/store/session";
import { RegisterState } from "@/utils/enums";

const loginSchema = z.object({
  email: z.string().email({ message: "Informe um e-mail válido" }),
  password: z.string().min(1, { message: "Informe sua senha" }),
  remember: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const navigate = useNavigate();
  const setSession = useSessionStore((state) => state.setSession);
  const setToken = useSessionStore((state) => state.setToken);
  const authService = useMemo(() => new AuthService(httpClientInstance), []);
  const ipService = useMemo(() => new IpService(), []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { remember: true },
  });

  const highlights = useMemo(
    () => [
      "Controle fiscal centralizado",
      "Suporte humano rápido",
      "Dados seguros e criptografados",
    ],
    [],
  );

  function getDataHoraBrasiliaISO() {
    const agora = new Date();
    const br = new Date(agora.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
    const pad = (n: number) => n.toString().padStart(2, "0");
    const ano = br.getFullYear();
    const mes = pad(br.getMonth() + 1);
    const dia = pad(br.getDate());
    const hora = pad(br.getHours());
    const min = pad(br.getMinutes());
    const seg = pad(br.getSeconds());
    // ISO com offset de Brasília (-03:00). Ajustar se horário de verão voltar.
    return `${ano}-${mes}-${dia}T${hora}:${min}:${seg}.000-03:00`;
  }

  function getBrowserName(ua: string): string {
    const electron = ua.match(/Electron\/([\d.]+)/i);
    const edge = ua.match(/Edg\/?([\d.]+)/i);
    const chrome = ua.match(/Chrome\/([\d.]+)/i);
    const firefox = ua.match(/Firefox\/([\d.]+)/i);
    const safari = ua.match(/Version\/([\d.]+).*Safari/i);

    // Se estiver em Electron (ex.: Cursor), priorizar o Chrome interno para registrar navegador real
    if (electron && chrome) return `Chrome ${chrome[1]}`;
    if (edge) return `Edge ${edge[1]}`;
    if (chrome) return `Chrome ${chrome[1]}`;
    if (firefox) return `Firefox ${firefox[1]}`;
    if (safari) return `Safari ${safari[1]}`;
    return "Navegador desconhecido";
  }

  const onSubmit = handleSubmit(async (data) => {
    try {
      const response = await authService.login({
        login: data.email,
        senha: data.password,
      });

      setSession(response);
      setToken(response.token);
      localStorage.setItem("token", response.token);
      if (response.refreshToken) {
        localStorage.setItem("refreshToken", response.refreshToken);
      }

      // Enviar log de acesso (não bloqueia login em caso de falha)
      try {
        const ip = await ipService.exec();
        const dataDeAcesso = getDataHoraBrasiliaISO();
        const tipo = getBrowserName(navigator.userAgent ?? "unknown");
        await authService.enviarLogs({
          nome: response.nome,
          email: response.email,
          nomeEmpresa: "", // não retornado no payload de login
          ip,
          dataDeAcesso,
          tipo,
        });
      } catch (logError) {
        console.warn("Falha ao enviar log de acesso:", logError);
      }

      const nextRoute = getRouteByRegisterState(response.estadoRegistro);
      navigate({ to: nextRoute });
    } catch (error) {
      console.error("Erro ao autenticar:", error);
      alert("Não foi possível entrar. Verifique suas credenciais.");
    }
  });

  function getRouteByRegisterState(state?: RegisterState): string {
    if (state === RegisterState.UsuarioAssinaturaCancelada) {
      return "/status/assinatura-cancelada";
    }

    if (
      state === RegisterState.DocumentacaoPendenteTrocaContador ||
      state === RegisterState.DocumentacaoPendenteAberturaEmpresa ||
      state === RegisterState.DocumentacaoEnviadaTrocaContador ||
      state === RegisterState.DocumentacaoEnviadaAberturaEmpresa ||
      state === RegisterState.PagamentoPendenteAberturaEmpresa ||
      state === RegisterState.PagamentoPendenteTrocaContador ||
      state === RegisterState.DocumentacaoValidacaoPendenteAberturaEmpresa ||
      state === RegisterState.DocumentacaoRecusadaAberturaEmpresa
    ) {
      if (
        state === RegisterState.PagamentoPendenteAberturaEmpresa ||
        state === RegisterState.PagamentoPendenteTrocaContador
      ) {
        return "/status/pagamento-pendente";
      }

      return "/status/documentacao";
    }

    if (state === RegisterState.Completado) {
      return "/dashboard";
    }

    return "/status/ativacao";
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <div className="container mx-auto flex min-h-screen items-center justify-center px-4 py-10">
        <div className="grid w-full max-w-6xl gap-10 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
              aria-label="Voltar"
            >
              <ArrowLeft className="h-4 w-4" /> Voltar
            </button>

            <div className="flex items-center gap-3">
              <div className="rounded-full bg-gradient-to-r from-secondary to-primary p-3 shadow-sm">
                <img src={Logo} alt="Lybber" className="h-7 w-auto" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Acesso seguro
                </p>
                <p className="text-xl font-semibold text-foreground">Entrar na sua conta</p>
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl font-bold leading-tight">Bem-vindo(a) de volta à Lybber</h1>
              <p className="text-muted-foreground text-base">
                Continue gerenciando seus serviços contábeis com segurança e rapidez.
              </p>

              <div className="flex flex-wrap gap-2">
                {highlights.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="hidden lg:block">
              <Separator className="my-6" />
              <p className="text-sm text-muted-foreground">
                Ainda não tem conta?
                <Link to="/auth/register" className="text-primary font-semibold hover:underline">
                  Abra sua conta Lybber
                </Link>
              </p>
            </div>
          </div>

          <Card className="shadow-lg border-border/80 bg-card/90 backdrop-blur">
            <CardHeader className="space-y-2">
              <CardTitle className="text-2xl">Acessar conta</CardTitle>
              <CardDescription>Use suas credenciais para entrar.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <form onSubmit={onSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="nome@empresa.com"
                      className="pl-10"
                      autoComplete="email"
                      {...register("email")}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10"
                      autoComplete="current-password"
                      {...register("password")}
                    />
                  </div>
                  {errors.password && (
                    <p className="text-sm text-destructive">{errors.password.message}</p>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-foreground">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      {...register("remember")}
                      defaultChecked
                    />
                    Lembrar de mim
                  </label>
                  <div className="flex flex-col items-end gap-1">
                    <button
                      type="button"
                      onClick={() => console.log("Esqueci senha")}
                      className="text-primary hover:underline bg-transparent border-none p-0 cursor-pointer"
                    >
                      Esqueci minha senha
                    </button>
                    <Link
                      to="/auth/primeiro-acesso"
                      className="text-primary hover:underline text-xs"
                    >
                      Primeiro acesso?
                    </Link>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Entrando..." : "Entrar"}
                </Button>
              </form>

              <Separator className="my-2" />

              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Novo na Lybber?</span>
                <Button variant="ghost" className="gap-2" asChild>
                  <Link to="/auth/register">
                    Criar conta
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
