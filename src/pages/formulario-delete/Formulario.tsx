import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Logo from "@/assets/LogoLarge.png";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ExclusaoContaService } from "@/services/api/solicitacaoExclusao/solicitacaoExclusao";
import { httpClientInstance } from "@/services/httpClientInstance";
import { useSessionStore } from "@/store/session";

const exclusaoSchema = z.object({
  motivo: z
    .string()
    .min(1, { message: "Por favor, informe o motivo da exclusão" })
    .max(250, { message: "O motivo não pode exceder 250 caracteres" }),
});

type ExclusaoForm = z.infer<typeof exclusaoSchema>;

export default function FormularioExclusao() {
  const navigate = useNavigate();
  const session = useSessionStore((state) => state.session);
  const solicitacao = new ExclusaoContaService(httpClientInstance);
  const token = session?.token ?? localStorage.getItem("token") ?? undefined;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ExclusaoForm>({
    resolver: zodResolver(exclusaoSchema),
    defaultValues: {
      motivo: "",
    },
  });

  const motivoAtual = watch("motivo") || "";
  const caracteresRestantes = 250 - motivoAtual.length;

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (!token) {
        alert("Sessão expirada. Por favor, faça login novamente para continuar.");
        navigate({ to: "/exclusao/solicitar" });
        return;
      }

      await solicitacao.exec(data.motivo, token);

      alert("Sua solicitação de exclusão de conta foi recebida. Aguarde o retorno de nossa aquipe");

      navigate({ to: "/exclusao/solicitar" });
    } catch (error) {
      console.error("Erro ao enviar solicitação:", error);
      alert("Não foi possível enviar sua solicitação. Tente novamente.");
    }
  });

  const handleCancelar = () => {
    if (confirm("Deseja cancelar a solicitação de exclusão?")) {
      navigate({ to: "/exclusao/solicitar" });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <div className="container mx-auto flex min-h-screen items-center justify-center px-4 py-10">
        <div className="grid w-full max-w-6xl gap-10 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-gradient-to-r from-secondary to-primary p-3 shadow-sm">
                <img src={Logo} alt="Lybber" className="h-7 w-auto" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Privacidade e segurança
                </p>
                <p className="text-xl font-semibold text-foreground">
                  Solicitação de exclusão de dados
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl font-bold leading-tight">
                Solicitar exclusão dos seus dados
              </h1>

              <div className="space-y-3">
                <h3 className="font-semibold text-foreground">
                  O que acontece após a solicitação:
                </h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <div className="mt-1 h-1.5 w-1.5 rounded-full bg-primary" />
                    Prazo de resposta: 1 dia útil.
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="mt-1 h-1.5 w-1.5 rounded-full bg-primary" />
                    Você será informado pelo WhatsApp ou e-mai de cadastrado:{" "}
                    <strong className="text-foreground">{session?.email}</strong>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="mt-1 h-1.5 w-1.5 rounded-full bg-primary" />
                    Ao concordar, todos os dados referentes à sua conta serão excluídos
                    permanentemente do nosso banco de dados
                  </li>
                </ul>
              </div>

              <p className="text-sm text-muted-foreground">
                Em conformidade com a{" "}
                <strong className="text-foreground">Lei Geral de Proteção de Dados (LGPD)</strong>,
                temos o compromisso de processar sua solicitação com segurança e transparência.
              </p>
            </div>
          </div>

          <Card className="shadow-lg border-border/80 bg-card/90 backdrop-blur">
            <CardHeader className="space-y-2">
              <CardTitle className="text-2xl">Informe o motivo</CardTitle>
              <CardDescription>
                Descreva brevemente o motivo da solicitação de exclusão (máximo 250 caracteres)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <form onSubmit={onSubmit} className="space-y-4">
                <div className="space-y-3">
                  <Label htmlFor="motivo" className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Motivo da exclusão
                  </Label>
                  <div className="relative">
                    <Textarea
                      id="motivo"
                      placeholder="Ex: Encerramento de atividades, privacidade, migração para outro sistema..."
                      className="min-h-[120px] resize-none"
                      maxLength={250}
                      {...register("motivo")}
                    />
                    <div className="mt-2 flex justify-between text-sm">
                      <div>
                        {errors.motivo && (
                          <p className="text-destructive">{errors.motivo.message}</p>
                        )}
                      </div>
                      <div
                        className={`text-xs ${caracteresRestantes < 20 ? "text-destructive" : "text-muted-foreground"}`}
                      >
                        {caracteresRestantes} caracteres restantes
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-border/50 bg-muted/30 p-4">
                  <h4 className="mb-2 font-medium">Dados que serão excluídos:</h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Perfil completo e dados cadastrais</li>
                    <li>• Histórico de atividades na plataforma</li>
                    <li>• Documentos e arquivos enviados</li>
                    <li>• Informações de pagamento e contratos</li>
                    <li>• Logs de acesso e auditoria</li>
                  </ul>
                </div>

                <div className="flex flex-col gap-3 pt-4">
                  <Button
                    type="submit"
                    className="w-full bg-destructive hover:bg-destructive/90"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Enviando..." : "Confirmar solicitação de exclusão"}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleCancelar}
                    disabled={isSubmitting}
                  >
                    Cancelar
                  </Button>
                </div>

                <p className="text-center text-xs text-muted-foreground pt-2">
                  Ao confirmar, você concorda com a exclusão permanente de todos os seus dados,
                  conforme nossa{" "}
                  <a href="/privacidade" className="text-primary hover:underline">
                    Política de Privacidade
                  </a>
                  .
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
