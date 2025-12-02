import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, FileUp, Loader2, Send, Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EmpresaService } from "@/services/empresa/EmpresaService";
import { httpClientInstance } from "@/services/httpClientInstance";
import { useSessionStore } from "@/store/session";
import type { AtividadeEmpresa, DocumentoEmpresa } from "@/types/empresa";

const addressSchema = z.object({
  cep: z.string().min(5),
  estado: z.string().min(2),
  cidade: z.string().min(2),
  bairro: z.string().min(2),
  logradouro: z.string().min(2),
  numero: z.string().min(1),
});

const formSchema = z.object({
  razaoSocial: z.string().min(3, "Informe a razão social"),
  telefone: z.string().min(8, "Informe o telefone"),
  area: z.string().min(2, "Informe a área"),
  email: z.string().email("E-mail inválido"),
  capitalSocial: z.coerce.number().nonnegative("Informe o capital social"),
  atividadeCodigo: z.string().min(1, "Selecione a atividade principal"),
  atividadeDescricao: z.string().optional(),
  atividadeServico: z.string().optional(),
  endereco: addressSchema,
  observacoes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function CompanyFlow() {
  const navigate = useNavigate();
  const { search } = useLocation();
  const session = useSessionStore((s) => s.session);
  const clearSession = useSessionStore((s) => s.clearSession);

  const [atividades, setAtividades] = useState<AtividadeEmpresa[]>([]);
  const [loadingAtividades, setLoadingAtividades] = useState(false);
  const [documents, setDocuments] = useState<DocumentoEmpresa[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const flow = useMemo(() => new URLSearchParams(search).get("flow") ?? "abrir-empresa", [search]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      razaoSocial: "",
      telefone: "",
      area: "",
      email: session?.email ?? "",
      capitalSocial: 0,
      atividadeCodigo: "",
      atividadeDescricao: "",
      atividadeServico: "",
      endereco: {
        cep: "",
        estado: "",
        cidade: "",
        bairro: "",
        logradouro: "",
        numero: "",
      },
      observacoes: "",
    },
  });

  const token = session?.token ?? localStorage.getItem("token") ?? undefined;
  const empresaService = useMemo(() => new EmpresaService(httpClientInstance, token), [token]);

  useEffect(() => {
    if (!token) {
      toast.error("Sessão expirada. Faça login novamente.");
      clearSession();
      navigate("/login");
    }
  }, [token, clearSession, navigate]);

  const fetchAtividades = useCallback(
    async (cnae?: string) => {
      try {
        setLoadingAtividades(true);
      const response = await empresaService.buscarAtividades({ page: 1, limit: 20, cnae });
      if (response.sucesso && "data" in response && response.data) {
        const lista = response.data.dados ?? response.data.atividades ?? [];
        setAtividades(lista);
      } else {
        toast.error("Não foi possível carregar atividades");
      }
      } catch (error) {
        console.error(error);
        toast.error("Erro ao buscar atividades");
      } finally {
        setLoadingAtividades(false);
      }
    },
    [empresaService],
  );

  useEffect(() => {
    fetchAtividades();
  }, [fetchAtividades]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      setSubmitting(true);
      const atividadePrincipal: AtividadeEmpresa = {
        codigo: data.atividadeCodigo,
        servico: data.atividadeServico ?? "",
        descricao: data.atividadeDescricao ?? "",
      };

      const payload = {
        razaoSocial: data.razaoSocial,
        telefone: data.telefone,
        area: data.area,
        email: data.email,
        capitalSocial: data.capitalSocial,
        endereco: data.endereco,
        atividades: [atividadePrincipal],
      };

      const response = await empresaService.cadastrarEmpresa(payload);
      if (!response.sucesso || !("data" in response) || !response.data?.sucesso) {
        toast.error("Falha ao cadastrar empresa");
        return;
      }

      if (documents.length > 0) {
        const docsResponse = await empresaService.enviarDocumentos(documents);
        if (!docsResponse.sucesso || !("data" in docsResponse) || !docsResponse.data?.sucesso) {
          toast.warning("Empresa cadastrada, mas houve erro ao enviar documentos.");
        }
      }

      toast.success("Empresa cadastrada com sucesso!");
      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao cadastrar empresa");
    } finally {
      setSubmitting(false);
    }
  });

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    const converters = Array.from(files).map(async (file) => {
      const base64 = await toBase64(file);
      return {
        pdfbase64: base64,
        fileName: file.name,
      } satisfies DocumentoEmpresa;
    });
    const converted = await Promise.all(converters);
    setDocuments((prev) => [...prev, ...converted]);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <div className="container mx-auto flex min-h-screen items-center justify-center px-4 py-12">
        <Card className="w-full max-w-5xl shadow-lg border-border/80 bg-card/90">
          <CardHeader className="space-y-2">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-wide">
                {flow === "abrir-empresa" ? "Abrir empresa" : "Trocar contador"}
              </span>
            </div>
            <CardTitle className="text-3xl">Cadastre sua empresa</CardTitle>
            <CardDescription>
              Preencha os dados da empresa, escolha a atividade e envie documentos para seguirmos
              com o processo.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-8">
            <section className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="razaoSocial">Razão social</Label>
                <Input
                  id="razaoSocial"
                  placeholder="Minha Empresa LTDA"
                  {...register("razaoSocial")}
                />
                {errors.razaoSocial && <ErrorText>{errors.razaoSocial.message}</ErrorText>}

                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="contato@empresa.com"
                  {...register("email")}
                />
                {errors.email && <ErrorText>{errors.email.message}</ErrorText>}

                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" placeholder="11999999999" {...register("telefone")} />
                {errors.telefone && <ErrorText>{errors.telefone.message}</ErrorText>}

                <Label htmlFor="area">Área de atuação</Label>
                <Input id="area" placeholder="Consultoria, Comércio..." {...register("area")} />
                {errors.area && <ErrorText>{errors.area.message}</ErrorText>}

                <Label htmlFor="capitalSocial">Capital social</Label>
                <Input
                  id="capitalSocial"
                  type="number"
                  step="0.01"
                  {...register("capitalSocial")}
                />
                {errors.capitalSocial && <ErrorText>{errors.capitalSocial.message}</ErrorText>}
              </div>

              <div className="space-y-3">
                <Label>Atividade principal (CNAE)</Label>
                <Select
                  value={watch("atividadeCodigo")}
                  onValueChange={(value) => {
                    const atividade = atividades.find((a) => a.codigo === value);
                    setValue("atividadeCodigo", value);
                    setValue("atividadeDescricao", atividade?.descricao ?? "");
                    setValue("atividadeServico", atividade?.servico ?? "");
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={loadingAtividades ? "Carregando..." : "Selecione"} />
                  </SelectTrigger>
                  <SelectContent className="max-h-[320px] w-[440px]">
                    {atividades.map((a) => (
                      <SelectItem key={a.codigo} value={a.codigo}>
                        <span className="font-medium">{a.codigo}</span>
                        <span className="ml-2 text-muted-foreground">{a.descricao}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.atividadeCodigo && <ErrorText>{errors.atividadeCodigo.message}</ErrorText>}

                <Label htmlFor="observacoes">Observações (opcional)</Label>
                <Textarea
                  id="observacoes"
                  placeholder="Algum detalhe adicional sobre a atividade ou operação."
                  {...register("observacoes")}
                />
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <Label>Endereço</Label>
                <Input placeholder="CEP" {...register("endereco.cep")} />
                <Input placeholder="Estado" {...register("endereco.estado")} />
                <Input placeholder="Cidade" {...register("endereco.cidade")} />
                <Input placeholder="Bairro" {...register("endereco.bairro")} />
                <Input placeholder="Logradouro" {...register("endereco.logradouro")} />
                <Input placeholder="Número" {...register("endereco.numero")} />
                {errors.endereco && <ErrorText>Preencha todos os campos do endereço.</ErrorText>}
              </div>

              <div className="space-y-3">
                <Label>Documentos (PDF)</Label>
                <div className="flex items-center gap-3">
                  <Button variant="outline" asChild>
                    <label className="flex cursor-pointer items-center gap-2">
                      <FileUp className="h-4 w-4" /> Selecionar PDFs
                      <input
                        type="file"
                        className="hidden"
                        accept="application/pdf"
                        multiple
                        onChange={(e) => handleFiles(e.target.files)}
                      />
                    </label>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => fetchAtividades()}>
                    Recarregar atividades
                  </Button>
                </div>
                {documents.length > 0 && (
                  <div className="rounded-lg border border-border/70 bg-muted/30 p-3 text-sm text-muted-foreground">
                    <p className="font-medium text-foreground">Documentos selecionados</p>
                    <ul className="mt-2 space-y-1">
                      {documents.map((doc) => (
                        <li key={doc.fileName}>{doc.fileName}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <Button variant="outline" asChild className="w-full sm:w-auto">
                <Link to="/dashboard">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Cancelar
                </Link>
              </Button>
              <Button disabled={submitting} onClick={onSubmit} className="w-full sm:w-auto gap-2">
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Enviar dados
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-destructive">{children}</p>;
}

function toBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
