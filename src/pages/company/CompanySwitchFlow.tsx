import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, FileUp, Loader2, Search, Send, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CompanySwitchService } from "@/services/empresa/CompanySwitchService";
import { httpClientInstance } from "@/services/httpClientInstance";
import { useSessionStore } from "@/store/session";
import type { DocumentoEmpresa } from "@/types/empresa";
import type { BuscaCnpjResponse } from "@/types/empresa-troca";

const switchSchema = z.object({
  cnpj: z.string().min(14, "Informe o CNPJ"),
  razaoSocial: z.string().min(3),
  telefone: z.string().min(8),
  email: z.string().email(),
  area: z.string().min(2),
  municipio: z.string().min(2),
  uf: z.string().min(2),
  bairro: z.string().min(1),
  rua: z.string().min(1),
  numero: z.string().min(1),
  cep: z.string().min(5),
  codigoMunicipio: z.string().min(1),
  inscricaoMunicipal: z.string().optional(),
  regimeTributario: z.string().min(1),
  quantidadeSocios: z.coerce.number().min(0),
  teveContador: z.boolean(),
  contadorNome: z.string().optional(),
  contadorTelefone: z.string().optional(),
  contadorEmail: z.string().email().optional(),
  teveFuncionariosUltimosDozeMeses: z.boolean(),
  temFuncionariosAtivos: z.boolean(),
  pendencia: z.coerce.number().min(0),
  inicioContabilidade: z.string().min(4),
  temAlvara: z.boolean(),
  registroConselhoClasse: z.boolean(),
  descricaoAtividades: z.string().min(3),
  possuiCertificadoDigital: z.boolean(),
  dataVencimentoCertificado: z.string().optional(),
  senhaCertificado: z.string().optional(),
});

type FormValues = z.infer<typeof switchSchema>;

export function CompanySwitchFlow() {
  const navigate = useNavigate();
  const session = useSessionStore((s) => s.session);
  const clearSession = useSessionStore((s) => s.clearSession);
  const token = session?.token ?? localStorage.getItem("token") ?? undefined;
  const service = useMemo(() => new CompanySwitchService(httpClientInstance, token), [token]);

  const [documents, setDocuments] = useState<DocumentoEmpresa[]>([]);
  const [loadingCnpj, setLoadingCnpj] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(switchSchema),
    defaultValues: {
      teveContador: true,
      teveFuncionariosUltimosDozeMeses: false,
      temFuncionariosAtivos: false,
      pendencia: 0,
      regimeTributario: "",
      descricaoAtividades: "",
      possuiCertificadoDigital: false,
      temAlvara: false,
      registroConselhoClasse: false,
      quantidadeSocios: 0,
      inicioContabilidade: new Date().toISOString().slice(0, 10),
    },
  });

  useEffect(() => {
    if (!token) {
      toast.error("Sessão expirada. Faça login novamente.");
      clearSession();
      navigate("/login");
    }
  }, [token, clearSession, navigate]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      setSubmitting(true);
      const payload = {
        teveContador: data.teveContador,
        contadorAntigo: data.teveContador
          ? {
              nome: data.contadorNome ?? "",
              telefone: data.contadorTelefone ?? "",
              email: data.contadorEmail ?? "",
            }
          : undefined,
        teveFuncionariosUltimosDozeMeses: data.teveFuncionariosUltimosDozeMeses,
        temFuncionariosAtivos: data.temFuncionariosAtivos,
        pendencia: data.pendencia,
        cnpj: data.cnpj,
        inscricaoMunicipal: data.inscricaoMunicipal,
        razaoSocial: data.razaoSocial,
        cep: data.cep,
        telefone: data.telefone,
        codigoMunicipio: data.codigoMunicipio,
        uf: data.uf,
        bairro: data.bairro,
        rua: data.rua,
        numero: data.numero,
        area: data.area,
        municipio: data.municipio,
        regimeTributario: data.regimeTributario,
        quantidadeSocios: data.quantidadeSocios,
        inicioContabilidade: data.inicioContabilidade,
        temAlvara: data.temAlvara,
        registroConselhoClasse: data.registroConselhoClasse,
        descricaoAtividades: data.descricaoAtividades,
        possuiCertificadoDigital: data.possuiCertificadoDigital,
        dataVencimentoCertificado: data.dataVencimentoCertificado,
        naturezaJuridica: undefined,
        capitalSocial: undefined,
        acronimoMe: undefined,
        senhaCertificado: data.senhaCertificado,
        fundacao: undefined,
      };

      const resp = await service.cadastrarTroca(payload);
      if (!resp.sucesso || !("data" in resp) || !resp.data?.sucesso) {
        toast.error("Falha ao cadastrar troca de contador");
        return;
      }

      if (documents.length > 0) {
        const docsResp = await service.enviarDocumentos(documents);
        if (!docsResp.sucesso || !("data" in docsResp) || !docsResp.data?.sucesso) {
          toast.warning("Cadastro salvo, mas documentos não foram enviados.");
        }
      }

      toast.success("Troca de contador registrada!");
      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao registrar troca de contador");
    } finally {
      setSubmitting(false);
    }
  });

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    const converters = Array.from(files).map(async (file) => {
      const base64 = await toBase64(file);
      return { pdfbase64: base64, fileName: file.name } satisfies DocumentoEmpresa;
    });
    const converted = await Promise.all(converters);
    setDocuments((prev) => [...prev, ...converted]);
  }

  async function handleBuscarCnpj(formData: FormValues) {
    if (!formData.cnpj) {
      toast.error("Informe o CNPJ");
      return;
    }
    try {
      setLoadingCnpj(true);
      const resp = await service.buscarCnpj(formData.cnpj);
      if (!resp.sucesso || !("data" in resp) || !resp.data) {
        toast.error("CNPJ não encontrado ou inválido");
        return;
      }
      preencherDadosCnpj(resp.data);
      toast.success("Dados carregados pelo CNPJ");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao buscar CNPJ");
    } finally {
      setLoadingCnpj(false);
    }
  }

  function preencherDadosCnpj(data: BuscaCnpjResponse) {
    setValue("razaoSocial", data.razaoSocial ?? "");
    setValue("email", data.email ?? "");
    setValue("telefone", data.telefone ?? "");
    setValue("area", data.area ?? "");
    setValue("municipio", data.municipio ?? "");
    setValue("uf", data.estado ?? "");
    setValue("bairro", data.bairro ?? "");
    setValue("rua", data.rua ?? "");
    setValue("numero", data.numero ?? "");
    setValue("cep", data.cep ?? "");
    setValue("codigoMunicipio", data.codigoMunicipio ?? "");
    if (data.capitalSocial !== undefined) setValue("quantidadeSocios", data.capitalSocial);
    if (data.fundacao) setValue("inicioContabilidade", data.fundacao.slice(0, 10));
    if (data.atividadesEmpresa?.length) {
      const principal =
        data.atividadesEmpresa.find((a) => a.principal) ?? data.atividadesEmpresa[0];
      if (principal?.atividade?.descricao) {
        setValue("descricaoAtividades", principal.atividade.descricao);
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
      <div className="container mx-auto flex min-h-screen items-center justify-center px-4 py-12">
        <Card className="w-full max-w-5xl shadow-lg border-border/80 bg-card/90">
          <CardHeader className="space-y-2">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-wide">Trocar contador</span>
            </div>
            <CardTitle className="text-3xl">Migrar sua contabilidade</CardTitle>
            <CardDescription>
              Busque pelo CNPJ, revise os dados e envie os documentos.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-8">
            <section className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="cnpj">CNPJ</Label>
                <div className="flex gap-2">
                  <Input id="cnpj" placeholder="Só números" {...register("cnpj")} />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleBuscarCnpj(getValues())}
                    disabled={loadingCnpj}
                  >
                    {loadingCnpj ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}{" "}
                    Buscar
                  </Button>
                </div>
                {errors.cnpj && <ErrorText>{errors.cnpj.message}</ErrorText>}

                <Label htmlFor="razaoSocial">Razão social</Label>
                <Input id="razaoSocial" {...register("razaoSocial")} />
                {errors.razaoSocial && <ErrorText>{errors.razaoSocial.message}</ErrorText>}

                <Label htmlFor="email">E-mail</Label>
                <Input id="email" type="email" {...register("email")} />
                {errors.email && <ErrorText>{errors.email.message}</ErrorText>}

                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" {...register("telefone")} />
                {errors.telefone && <ErrorText>{errors.telefone.message}</ErrorText>}

                <Label htmlFor="area">Área</Label>
                <Input id="area" {...register("area")} />
                {errors.area && <ErrorText>{errors.area.message}</ErrorText>}
              </div>

              <div className="space-y-3">
                <Label htmlFor="municipio">Município</Label>
                <Input id="municipio" {...register("municipio")} />
                {errors.municipio && <ErrorText>{errors.municipio.message}</ErrorText>}

                <Label htmlFor="uf">UF</Label>
                <Input id="uf" {...register("uf")} />
                {errors.uf && <ErrorText>{errors.uf.message}</ErrorText>}

                <Label htmlFor="bairro">Bairro</Label>
                <Input id="bairro" {...register("bairro")} />
                {errors.bairro && <ErrorText>{errors.bairro.message}</ErrorText>}

                <Label htmlFor="rua">Rua</Label>
                <Input id="rua" {...register("rua")} />
                {errors.rua && <ErrorText>{errors.rua.message}</ErrorText>}

                <Label htmlFor="numero">Número</Label>
                <Input id="numero" {...register("numero")} />
                {errors.numero && <ErrorText>{errors.numero.message}</ErrorText>}

                <Label htmlFor="cep">CEP</Label>
                <Input id="cep" {...register("cep")} />
                {errors.cep && <ErrorText>{errors.cep.message}</ErrorText>}

                <Label htmlFor="codigoMunicipio">Código do município</Label>
                <Input id="codigoMunicipio" {...register("codigoMunicipio")} />
                {errors.codigoMunicipio && <ErrorText>{errors.codigoMunicipio.message}</ErrorText>}
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="regimeTributario">Regime tributário</Label>
                <Input id="regimeTributario" {...register("regimeTributario")} />
                {errors.regimeTributario && (
                  <ErrorText>{errors.regimeTributario.message}</ErrorText>
                )}

                <Label htmlFor="quantidadeSocios">Quantidade de sócios</Label>
                <Input id="quantidadeSocios" type="number" {...register("quantidadeSocios")} />

                <Label htmlFor="inicioContabilidade">Início contabilidade</Label>
                <Input id="inicioContabilidade" type="date" {...register("inicioContabilidade")} />

                <Label htmlFor="descricaoAtividades">Descrição das atividades</Label>
                <Textarea id="descricaoAtividades" {...register("descricaoAtividades")} />
                {errors.descricaoAtividades && (
                  <ErrorText>{errors.descricaoAtividades.message}</ErrorText>
                )}
              </div>

              <div className="space-y-3">
                <Label>Contador anterior</Label>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                  <Input placeholder="Nome" {...register("contadorNome")} />
                  <Input placeholder="Telefone" {...register("contadorTelefone")} />
                  <Input placeholder="E-mail" {...register("contadorEmail")} />
                </div>

                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  <Label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" {...register("teveFuncionariosUltimosDozeMeses")} /> Teve
                    funcionários nos últimos 12 meses
                  </Label>
                  <Label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" {...register("temFuncionariosAtivos")} /> Tem
                    funcionários ativos
                  </Label>
                  <Label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" {...register("temAlvara")} /> Possui alvará
                  </Label>
                  <Label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" {...register("registroConselhoClasse")} /> Registro em
                    conselho de classe
                  </Label>
                  <Label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" {...register("possuiCertificadoDigital")} /> Possui
                    certificado digital
                  </Label>
                </div>

                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  <Input placeholder="Pendência (0 = sem)" {...register("pendencia")} />
                  <Input
                    placeholder="Senha certificado (se houver)"
                    {...register("senhaCertificado")}
                  />
                </div>
                <Input
                  type="date"
                  placeholder="Vencimento do certificado"
                  {...register("dataVencimentoCertificado")}
                />
              </div>
            </section>

            <section className="space-y-3">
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
                {documents.length > 0 && (
                  <span className="text-sm text-muted-foreground">
                    {documents.length} arquivo(s) pronto(s)
                  </span>
                )}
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
