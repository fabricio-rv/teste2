import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, FileUp, Loader2, Search, Send, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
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
import { maskPhoneBR } from "@/utils/format/phoneBR";

type DocumentoTipo = "iptu" | "contrato" | "avcb";

type DocumentoObrigatorio = {
  tipo: DocumentoTipo;
  file: DocumentoEmpresa | null;
};

const formSchema = z.object({
  razaoSocial: z.string().min(3, "Informe a razão social"),
  telefone: z.string().optional().or(z.literal("")),
  area: z.string().optional().or(z.literal("")),
  email: z.string().email("E-mail inválido"),
  capitalSocial: z.coerce.number().nonnegative("Informe o capital social"),
  atividadeCodigo: z.string().min(1, "Selecione a atividade principal"),
  atividadeDescricao: z.string().optional(),
  atividadeServico: z.string().optional(),
  observacoes: z.string().optional(),
});

export type OpenCompanyFormValues = z.infer<typeof formSchema>;

export function OpenCompanyFlow() {
  const navigate = useNavigate();
  const session = useSessionStore((s) => s.session);
  const clearSession = useSessionStore((s) => s.clearSession);
  const [atividades, setAtividades] = useState<AtividadeEmpresa[]>([]);
  const [atividadesFiltradas, setAtividadesFiltradas] = useState<AtividadeEmpresa[]>([]);
  const [loadingAtividades, setLoadingAtividades] = useState(false);
  const [atividadesSecundarias, setAtividadesSecundarias] = useState<AtividadeEmpresa[]>([]);
  const [buscaCnae, setBuscaCnae] = useState("");
  const [documentosObrigatorios, setDocumentosObrigatorios] = useState<DocumentoObrigatorio[]>([
    { tipo: "iptu", file: null },
    { tipo: "contrato", file: null },
    { tipo: "avcb", file: null },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [telefoneValue, setTelefoneValue] = useState("");

  const token = session?.token ?? localStorage.getItem("token") ?? undefined;
  const empresaService = useMemo(() => new EmpresaService(httpClientInstance, token), [token]);

  useEffect(() => {
    if (!token) {
      toast.error("Sessão expirada. Faça login novamente.");
      clearSession();
      navigate({ to: "/auth/login" });
    }
  }, [token, clearSession, navigate]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<OpenCompanyFormValues>({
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
      observacoes: "",
    },
  });

  const fetchAtividades = useCallback(
    async (cnae?: string) => {
      try {
        setLoadingAtividades(true);
        // Buscar todas as atividades com limite alto ou fazer paginação
        // Primeiro, buscar sem filtro para trazer todas
        const response = await empresaService.buscarAtividades({
          page: 1,
          limit: 1000, // Aumentar limite para trazer mais resultados
          cnae: cnae || undefined,
        });
        if (response.sucesso && "data" in response && response.data) {
          const lista = response.data.dados ?? response.data.atividades ?? [];
          setAtividades(lista);
          setAtividadesFiltradas(lista);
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

  // Filtrar atividades localmente quando buscaCnae mudar
  useEffect(() => {
    if (!buscaCnae.trim()) {
      setAtividadesFiltradas(atividades);
      return;
    }

    const termo = buscaCnae.toLowerCase().trim();
    const filtradas = atividades.filter(
      (a) =>
        a.codigo.toLowerCase().includes(termo) ||
        a.descricao.toLowerCase().includes(termo) ||
        a.servico?.toLowerCase().includes(termo),
    );
    setAtividadesFiltradas(filtradas);
  }, [buscaCnae, atividades]);

  // Buscar na API quando o usuário digitar um CNAE específico
  const handleBuscarCnae = useCallback(() => {
    if (buscaCnae.trim()) {
      fetchAtividades(buscaCnae.trim());
    } else {
      fetchAtividades();
    }
  }, [buscaCnae, fetchAtividades]);

  // Validar documentos obrigatórios
  const validarDocumentos = () => {
    const faltando = documentosObrigatorios.filter((doc) => !doc.file);
    if (faltando.length > 0) {
      toast.error("Todos os documentos obrigatórios devem ser enviados.");
      return false;
    }
    return true;
  };

  const onSubmit = handleSubmit(async (data) => {
    if (!validarDocumentos()) {
      return;
    }

    try {
      setSubmitting(true);
      const atividadePrincipal: AtividadeEmpresa = {
        codigo: data.atividadeCodigo,
        servico: data.atividadeServico ?? "",
        descricao: data.atividadeDescricao ?? "",
      };

      // Remove caracteres não numéricos do telefone antes de enviar (se fornecido)
      const telefoneLimpo = data.telefone ? data.telefone.replace(/\D/g, "") : "";

      const payload = {
        razaoSocial: data.razaoSocial,
        telefone: telefoneLimpo,
        area: data.area ?? "",
        email: data.email,
        capitalSocial: data.capitalSocial,
        endereco: {
          cep: "",
          estado: "",
          cidade: "",
          bairro: "",
          logradouro: "",
          numero: "",
        }, // Endereço será preenchido manualmente depois
        atividades: [atividadePrincipal, ...atividadesSecundarias],
      };

      const response = await empresaService.cadastrarEmpresa(payload);
      if (!response.sucesso || !("data" in response) || !response.data?.sucesso) {
        toast.error("Falha ao cadastrar empresa");
        return;
      }

      const todosDocumentos = documentosObrigatorios
        .map((doc) => doc.file)
        .filter((file): file is DocumentoEmpresa => file !== null);

      if (todosDocumentos.length > 0) {
        const docsResponse = await empresaService.enviarDocumentos(todosDocumentos);
        if (!docsResponse.sucesso || !("data" in docsResponse) || !docsResponse.data?.sucesso) {
          toast.warning("Empresa cadastrada, mas houve erro ao enviar documentos.");
        }
      }

      toast.success("Empresa cadastrada com sucesso!");
      navigate({ to: "/auth/login" });
    } catch (error) {
      console.error(error);
      toast.error("Erro ao cadastrar empresa");
    } finally {
      setSubmitting(false);
    }
  });

  async function handleFileUpload(tipo: DocumentoTipo, files: FileList | null) {
    if (!files || files.length === 0) return;

    const file = files[0]; // Apenas um arquivo por tipo
    if (file.type !== "application/pdf") {
      toast.error("Apenas arquivos PDF são aceitos.");
      return;
    }

    const base64 = await toBase64(file);
    const documento: DocumentoEmpresa = {
      pdfbase64: base64,
      fileName: file.name,
    };

    setDocumentosObrigatorios((prev) =>
      prev.map((doc) => (doc.tipo === tipo ? { ...doc, file: documento } : doc)),
    );
    toast.success("Documento enviado com sucesso!");
  }

  function removerDocumento(tipo: DocumentoTipo) {
    setDocumentosObrigatorios((prev) =>
      prev.map((doc) => (doc.tipo === tipo ? { ...doc, file: null } : doc)),
    );
  }

  function adicionarAtividadeSecundaria() {
    if (atividadesSecundarias.length >= 9) {
      toast.warning("Você pode adicionar no máximo 9 atividades secundárias.");
      return;
    }
    const tempId = `temp-${Date.now()}-${Math.random()}`;
    setAtividadesSecundarias((prev) => [
      ...prev,
      { codigo: "", servico: "", descricao: "", tempId } as AtividadeEmpresa & { tempId: string },
    ]);
  }

  function removerAtividadeSecundaria(tempId: string) {
    setAtividadesSecundarias((prev) =>
      prev.filter((atv) => {
        const atvWithId = atv as AtividadeEmpresa & { tempId?: string };
        return atvWithId.tempId !== tempId;
      }),
    );
  }

  function atualizarAtividadeSecundaria(
    tempId: string,
    codigo: string,
    atividade: AtividadeEmpresa | undefined,
  ) {
    setAtividadesSecundarias((prev) =>
      prev.map((atv) => {
        const atvWithId = atv as AtividadeEmpresa & { tempId?: string };
        return atvWithId.tempId === tempId
          ? ({
              codigo,
              servico: atividade?.servico ?? "",
              descricao: atividade?.descricao ?? "",
              tempId,
            } as AtividadeEmpresa & { tempId: string })
          : atv;
      }),
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <div className="container mx-auto flex min-h-screen items-center justify-center px-4 py-12">
        <Card className="w-full max-w-5xl shadow-lg border-border/80 bg-card/90">
          <CardHeader className="space-y-2">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-wide">Abrir empresa</span>
            </div>
            <CardTitle className="text-3xl">Cadastre sua empresa</CardTitle>
            <CardDescription>
              Preencha os dados da empresa, escolha a atividade e envie documentos para seguirmos
              com o processo.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-8">
            {/* Alerta sobre formato PDF */}
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800">
                Atenção: Os documentos devem estar no formato PDF
              </p>
            </div>

            <section className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="razaoSocial">
                  Denominação da Razão Social (Nome da Empresa){" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input id="razaoSocial" placeholder="Digite o nome" {...register("razaoSocial")} />
                {errors.razaoSocial && <ErrorText>{errors.razaoSocial.message}</ErrorText>}

                <Label htmlFor="email">
                  E-mail <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  readOnly
                  className="bg-muted cursor-not-allowed"
                  {...register("email")}
                />
                {errors.email && <ErrorText>{errors.email.message}</ErrorText>}

                <Label htmlFor="telefone">
                  Telefone <span className="text-muted-foreground text-sm">(opcional)</span>
                </Label>
                <Input
                  id="telefone"
                  placeholder="(11) 99999-9999"
                  value={telefoneValue}
                  onChange={(e) => {
                    const masked = maskPhoneBR(e.target.value);
                    setTelefoneValue(masked);
                    const numbersOnly = e.target.value.replace(/\D/g, "");
                    setValue("telefone", numbersOnly, { shouldValidate: true });
                  }}
                />
                {errors.telefone && <ErrorText>{errors.telefone.message}</ErrorText>}

                <Label htmlFor="area">
                  Área de atuação <span className="text-muted-foreground text-sm">(opcional)</span>
                </Label>
                <Input id="area" placeholder="Consultoria, Comércio..." {...register("area")} />
                {errors.area && <ErrorText>{errors.area.message}</ErrorText>}

                <Label htmlFor="capitalSocial">
                  Valor do Capital Social <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="capitalSocial"
                  type="number"
                  step="0.01"
                  placeholder="Ex: 1000.00"
                  {...register("capitalSocial")}
                />
                {errors.capitalSocial && <ErrorText>{errors.capitalSocial.message}</ErrorText>}
              </div>

              <div className="space-y-3">
                <Label>
                  Atividade principal (CNAE) <span className="text-destructive">*</span>
                </Label>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Buscar por CNAE ou descrição..."
                      value={buscaCnae}
                      onChange={(e) => setBuscaCnae(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleBuscarCnae();
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleBuscarCnae}
                      disabled={loadingAtividades}
                    >
                      {loadingAtividades ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  {buscaCnae && (
                    <p className="text-xs text-muted-foreground">
                      {atividadesFiltradas.length} atividade(s) encontrada(s)
                    </p>
                  )}
                  <Select
                    value={watch("atividadeCodigo")}
                    onValueChange={(value) => {
                      const atividade = atividadesFiltradas.find((a) => a.codigo === value);
                      setValue("atividadeCodigo", value);
                      setValue("atividadeDescricao", atividade?.descricao ?? "");
                      setValue("atividadeServico", atividade?.servico ?? "");
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue
                        placeholder={loadingAtividades ? "Carregando..." : "Selecione"}
                      />
                    </SelectTrigger>
                    <SelectContent className="max-h-[320px] min-w-[var(--radix-select-trigger-width)] w-[var(--radix-select-trigger-width)]">
                      {atividadesFiltradas.length > 0 ? (
                        atividadesFiltradas.map((a) => (
                          <SelectItem key={a.codigo} value={a.codigo}>
                            <span className="font-medium">{a.codigo}</span>
                            <span className="ml-2 text-muted-foreground">{a.descricao}</span>
                          </SelectItem>
                        ))
                      ) : (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          Nenhuma atividade encontrada
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                {errors.atividadeCodigo && <ErrorText>{errors.atividadeCodigo.message}</ErrorText>}

                <Label htmlFor="observacoes">
                  Observações <span className="text-muted-foreground text-sm">(opcional)</span>
                </Label>
                <Textarea
                  id="observacoes"
                  placeholder="Algum detalhe adicional sobre a atividade ou operação."
                  {...register("observacoes")}
                />
              </div>
            </section>

            {/* Atividades Secundárias */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>
                  Atividades secundárias{" "}
                  <span className="text-muted-foreground text-sm font-normal">
                    (opcional, até 9)
                  </span>
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={adicionarAtividadeSecundaria}
                  disabled={atividadesSecundarias.length >= 9}
                >
                  + Adicionar atividade
                </Button>
              </div>
              {atividadesSecundarias.map((atividade) => {
                const atividadeWithId = atividade as AtividadeEmpresa & { tempId?: string };
                const tempId =
                  atividadeWithId.tempId || atividade.codigo || `sec-${atividade.descricao}`;
                return (
                  <div key={tempId} className="flex gap-2 items-start">
                    <Select
                      value={atividade.codigo}
                      onValueChange={(value) => {
                        const atividadeEncontrada = atividadesFiltradas.find(
                          (a) => a.codigo === value,
                        );
                        atualizarAtividadeSecundaria(tempId, value, atividadeEncontrada);
                      }}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Selecione uma atividade" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[320px] min-w-[var(--radix-select-trigger-width)] w-[var(--radix-select-trigger-width)]">
                        {atividadesFiltradas
                          .filter(
                            (a) =>
                              a.codigo !== watch("atividadeCodigo") &&
                              !atividadesSecundarias.some((atv) => {
                                const atvWithId = atv as AtividadeEmpresa & { tempId?: string };
                                return atvWithId.tempId !== tempId && atv.codigo === a.codigo;
                              }),
                          )
                          .map((a) => (
                            <SelectItem key={a.codigo} value={a.codigo}>
                              <span className="font-medium">{a.codigo}</span>
                              <span className="ml-2 text-muted-foreground">{a.descricao}</span>
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removerAtividadeSecundaria(tempId)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                );
              })}
            </section>

            {/* Documentos Obrigatórios */}
            <section className="space-y-4">
              <Label className="text-base font-semibold">Documentos obrigatórios</Label>

              {/* IPTU */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  IPTU - 2024 ou 2025 - Página externa (Capa) com dados do imóvel - Cópia Simples,
                  do local onde será estabelecido a empresa (obrigatório)
                </Label>
                <div className="flex items-center gap-2">
                  <Button variant="outline" asChild className="flex-1">
                    <label className="flex cursor-pointer items-center justify-center gap-2">
                      <FileUp className="h-4 w-4" /> Escolha um arquivo
                      <input
                        type="file"
                        className="hidden"
                        accept="application/pdf"
                        onChange={(e) => handleFileUpload("iptu", e.target.files)}
                      />
                    </label>
                  </Button>
                  {documentosObrigatorios.find((d) => d.tipo === "iptu")?.file && (
                    <div className="flex items-center gap-2 flex-1">
                      <span className="text-sm text-muted-foreground truncate">
                        {documentosObrigatorios.find((d) => d.tipo === "iptu")?.file?.fileName}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removerDocumento("iptu")}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Contrato de Locação/Escritura */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Cópia do Contrato de Locação, as assinaturas deverão estar com firma reconhecida
                  OU Escritura em nome do sócio. (obrigatório)
                </Label>
                <div className="flex items-center gap-2">
                  <Button variant="outline" asChild className="flex-1">
                    <label className="flex cursor-pointer items-center justify-center gap-2">
                      <FileUp className="h-4 w-4" /> Escolha um arquivo
                      <input
                        type="file"
                        className="hidden"
                        accept="application/pdf"
                        onChange={(e) => handleFileUpload("contrato", e.target.files)}
                      />
                    </label>
                  </Button>
                  {documentosObrigatorios.find((d) => d.tipo === "contrato")?.file && (
                    <div className="flex items-center gap-2 flex-1">
                      <span className="text-sm text-muted-foreground truncate">
                        {documentosObrigatorios.find((d) => d.tipo === "contrato")?.file?.fileName}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removerDocumento("contrato")}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* AVCB */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Cópia do AVCB do imóvel - vigente (obrigatório)
                </Label>
                <div className="flex items-center gap-2">
                  <Button variant="outline" asChild className="flex-1">
                    <label className="flex cursor-pointer items-center justify-center gap-2">
                      <FileUp className="h-4 w-4" /> Escolha um arquivo
                      <input
                        type="file"
                        className="hidden"
                        accept="application/pdf"
                        onChange={(e) => handleFileUpload("avcb", e.target.files)}
                      />
                    </label>
                  </Button>
                  {documentosObrigatorios.find((d) => d.tipo === "avcb")?.file && (
                    <div className="flex items-center gap-2 flex-1">
                      <span className="text-sm text-muted-foreground truncate">
                        {documentosObrigatorios.find((d) => d.tipo === "avcb")?.file?.fileName}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removerDocumento("avcb")}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <Button variant="outline" asChild className="w-full sm:w-auto">
                <Link to="/status/ativacao">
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
