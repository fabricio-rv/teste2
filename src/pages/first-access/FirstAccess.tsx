import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, KeyRound, Lock, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import Logo from "@/assets/LogoLarge.png";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ValidateUserFirstAccessService } from "@/services/api/auth/ValidateUserFirstAccessService";
import { httpClientInstance } from "@/services/httpClientInstance";

const firstAccessSchema = z
  .object({
    email: z.string().email({ message: "Informe um e-mail válido" }),
    senhaTemporaria: z.string().min(1, { message: "Informe a senha temporária" }),
    novaSenha: z
      .string()
      .min(4, "A senha deve ter pelo menos 4 caracteres.")
      .max(36, "A senha não pode ter mais de 36 caracteres."),
    confirmNewPassword: z
      .string()
      .min(4, "A senha deve ter pelo menos 4 caracteres.")
      .max(36, "A senha não pode ter mais de 36 caracteres."),
  })
  .refine((data) => data.novaSenha === data.confirmNewPassword, {
    message: "As senhas não coincidem",
    path: ["confirmNewPassword"],
  });

type FirstAccessFormData = z.infer<typeof firstAccessSchema>;

export default function FirstAccess() {
  const navigate = useNavigate();
  const { location } = useRouterState();
  const [loading, setLoading] = useState(false);
  const validateUserFirstAccessService = new ValidateUserFirstAccessService(httpClientInstance);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const message = searchParams.get("message");

    if (message) {
      toast.success(message);
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete("message");
      window.history.replaceState({}, document.title, newUrl.toString());
    }
  }, [location.search]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FirstAccessFormData>({
    resolver: zodResolver(firstAccessSchema),
    defaultValues: {
      email: "",
      senhaTemporaria: "",
      novaSenha: "",
      confirmNewPassword: "",
    },
  });

  const onSubmit = handleSubmit(async (data) => {
    setLoading(true);

    try {
      if (data.novaSenha !== data.confirmNewPassword) {
        toast.error("A nova senha e a confirmação não correspondem.");
        setLoading(false);
        return;
      }

      const response = await validateUserFirstAccessService.exec({
        email: data.email,
        senhaTemporaria: data.senhaTemporaria,
        novaSenha: data.novaSenha,
      });

      if (response.sucesso) {
        toast.success("A sua senha foi alterada com sucesso!");
        navigate({
          to: "/auth/login",
          state: (prev) => ({
            ...prev,
            message: "Senha alterada com sucesso! Faça login com sua nova senha.",
          }),
        });
      } else {
        toast.error("Erro ao alterar a senha. Verifique os dados informados.");
      }
    } catch (error) {
      console.error("Erro ao validar usuário:", error);
      toast.error("Ocorreu um erro ao atualizar a senha. Verifique os dados informados.");
    } finally {
      setLoading(false);
    }
  });

  const highlights = [
    "Troque sua senha temporária",
    "Crie uma senha segura",
    "Acesse sua conta com segurança",
  ];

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
                  Primeiro acesso
                </p>
                <p className="text-xl font-semibold text-foreground">Configure sua senha</p>
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl font-bold leading-tight">Bem-vindo(a) à Lybber</h1>
              <p className="text-muted-foreground text-base">
                Insira a senha temporária enviada por email e crie uma nova senha para acessar sua
                conta.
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
                Já tem uma conta?
                <Link to="/auth/login" className="text-primary font-semibold hover:underline ml-1">
                  Faça login
                </Link>
              </p>
            </div>
          </div>

          <Card className="shadow-lg border-border/80 bg-card/90 backdrop-blur">
            <CardHeader className="space-y-2">
              <CardTitle className="text-2xl">Primeiro acesso</CardTitle>
              <CardDescription>
                Use a senha temporária enviada por email para criar sua senha definitiva.
              </CardDescription>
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
                  <Label htmlFor="senhaTemporaria">Senha temporária</Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="senhaTemporaria"
                      type="password"
                      placeholder="Digite sua senha temporária"
                      className="pl-10"
                      autoComplete="current-password"
                      {...register("senhaTemporaria")}
                    />
                  </div>
                  {errors.senhaTemporaria && (
                    <p className="text-sm text-destructive">{errors.senhaTemporaria.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="novaSenha">Nova senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="novaSenha"
                      type="password"
                      placeholder="Crie uma nova senha"
                      className="pl-10"
                      autoComplete="new-password"
                      {...register("novaSenha")}
                    />
                  </div>
                  {errors.novaSenha && (
                    <p className="text-sm text-destructive">{errors.novaSenha.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmNewPassword">Confirmar nova senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="confirmNewPassword"
                      type="password"
                      placeholder="Confirme a nova senha"
                      className="pl-10"
                      autoComplete="new-password"
                      {...register("confirmNewPassword")}
                    />
                  </div>
                  {errors.confirmNewPassword && (
                    <p className="text-sm text-destructive">{errors.confirmNewPassword.message}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Processando..." : "Alterar senha"}
                </Button>
              </form>

              <Separator className="my-2" />

              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Já tem uma conta?</span>
                <Button variant="ghost" className="gap-2" asChild>
                  <Link to="/auth/login">Fazer login</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
