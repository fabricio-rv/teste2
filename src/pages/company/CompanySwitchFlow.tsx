import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, FileUp, Loader2, Search, Send, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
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
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { AuthService } from "@/services/api/auth/AuthService";
import { CompanySwitchService } from "@/services/empresa/CompanySwitchService";
import { httpClientInstance } from "@/services/httpClientInstance";
import { useSessionStore } from "@/store/session";
import type { BuscaCnpjResponse, TrocaContadorPayload } from "@/types/empresa-troca";
import Checkbox from "@/utils/checkbox";
import { maskCnpj } from "@/utils/format/cnpj";
import { maskPhoneBR } from "@/utils/format/phoneBR";
import { maskZipCode } from "@/utils/format/zipCode";

const switchSchema = z
  .object({
    cnpj: z.string().min(14, "Informe o CNPJ"),
    razaoSocial: z.string().min(3, "Informe a razão social"),
    telefone: z.string().min(8, "Informe o telefone"),
    email: z.string().email("E-mail inválido"),
    area: z.string().min(2, "Informe a área"),
    municipio: z.string().min(2, "Informe o município"),
    uf: z.string().min(2, "Informe o UF"),
    bairro: z.string().min(1, "Informe o bairro"),
    rua: z.string().min(1, "Informe a rua"),
    numero: z.string().min(1, "Informe o número"),
    cep: z.string().min(5, "Informe o CEP"),
    codigoMunicipio: z.string().min(1, "Informe o código do município"),
    inscricaoMunicipal: z.string().min(1, "Informe a inscrição municipal"),
    regimeTributario: z.enum(["Simples Nacional", "Micro empresa individual (MEI)"], {
      errorMap: () => ({ message: "Selecione o regime tributário" }),
    }),
    teveContador: z.boolean(),
    contadorNome: z.string().optional(),
    contadorTelefone: z.string().optional(),
    contadorEmail: z
      .union([z.string().email("E-mail inválido"), z.literal(""), z.undefined()])
      .optional(),
    teveFuncionariosUltimosDozeMeses: z.boolean(),
    temFuncionariosAtivos: z.boolean(),
    pendencia: z.enum(["1", "2", "3"], {
      errorMap: () => ({ message: "Selecione uma opção" }),
    }),
    temAlvara: z.boolean(),
    registroConselhoClasse: z.boolean(),
    descricaoAtividades: z.string().min(3, "Informe a descrição das atividades"),
    possuiCertificadoDigital: z.boolean(),
    senhaCertificado: z.string().optional(),
    concordoEnvioDados: z.boolean(),
    cienteRecebimentoEmail: z.boolean(),
  })
  .refine(
    (data) => {
      if (data.teveContador) {
        const nomeValido = data.contadorNome && data.contadorNome.trim().length > 0;
        const telefoneValido = data.contadorTelefone && data.contadorTelefone.trim().length > 0;
        const emailValido = data.contadorEmail && data.contadorEmail.trim().length > 0;
        // Validação básica de email (contém @ e .)
        const emailFormatValido =
          emailValido &&
          data.contadorEmail &&
          data.contadorEmail.includes("@") &&
          data.contadorEmail.includes(".");
        return nomeValido && telefoneValido && emailFormatValido;
      }
      return true;
    },
    {
      message: "Preencha todos os dados do contador anterior corretamente",
      path: ["contadorNome"],
    },
  )
  .refine(
    (data) => {
      if (data.possuiCertificadoDigital) {
        return data.senhaCertificado && data.senhaCertificado.trim().length > 0;
      }
      return true;
    },
    {
      message: "Informe a senha do certificado digital",
      path: ["senhaCertificado"],
    },
  )
  .refine(
    (data) => {
      return data.concordoEnvioDados === true && data.cienteRecebimentoEmail === true;
    },
    {
      message: "Aceite os termos para continuar",
      path: ["concordoEnvioDados"],
    },
  );

type FormValues = z.infer<typeof switchSchema>;

export function CompanySwitchFlow() {
  const navigate = useNavigate();
  const session = useSessionStore((s) => s.session);
  const clearSession = useSessionStore((s) => s.clearSession);
  const setSession = useSessionStore((s) => s.setSession);
  const setToken = useSessionStore((s) => s.setToken);
  const token = session?.token ?? localStorage.getItem("token") ?? undefined;
  const service = useMemo(() => new CompanySwitchService(httpClientInstance, token), [token]);
  const authService = useMemo(() => new AuthService(httpClientInstance), []);

  const [loadingCnpj, setLoadingCnpj] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cnpjBuscado, setCnpjBuscado] = useState(false);
  const [cnpjValue, setCnpjValue] = useState("");
  const [telefoneValue, setTelefoneValue] = useState("");
  const [contadorTelefoneValue, setContadorTelefoneValue] = useState("");
  const [certificadoFile, setCertificadoFile] = useState<File | null>(null);
  const [enviandoDocumentos, setEnviandoDocumentos] = useState(false);
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  const [dadosCnpj, setDadosCnpj] = useState<{
    capitalSocial?: number;
    naturezaJuridica?: number;
    fundacao?: string;
    acronimoMe?: string;
  }>({});

  type DocumentoTipo = "contrato-social" | "iptu" | "defis";

  interface DocumentoObrigatorio {
    tipo: DocumentoTipo;
    file: { pdfbase64: string; fileName: string } | null;
  }

  const [documentosObrigatorios, setDocumentosObrigatorios] = useState<DocumentoObrigatorio[]>([
    { tipo: "contrato-social", file: null },
    { tipo: "iptu", file: null },
    { tipo: "defis", file: null },
  ]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(switchSchema),
    defaultValues: {
      teveContador: false,
      teveFuncionariosUltimosDozeMeses: false,
      temFuncionariosAtivos: false,
      pendencia: "2",
      regimeTributario: undefined,
      descricaoAtividades: "",
      possuiCertificadoDigital: false,
      temAlvara: false,
      registroConselhoClasse: false,
      concordoEnvioDados: false,
      cienteRecebimentoEmail: false,
    },
  });

  const teveContador = watch("teveContador");
  const possuiCertificadoDigital = watch("possuiCertificadoDigital");

  useEffect(() => {
    if (!token) {
      toast.error("Sessão expirada. Faça login novamente.");
      clearSession();
      navigate({ to: "/auth/login" });
    }
  }, [token, clearSession, navigate]);

  const onSubmit = handleSubmit(async (data) => {
    if (!validarDocumentos()) {
      return;
    }

    if (!cnpjBuscado) {
      toast.error("Por favor, busque o CNPJ antes de enviar");
      return;
    }

    try {
      setSubmitting(true);

      // Limpar telefone antes de enviar
      const telefoneLimpo = data.telefone.replace(/\D/g, "");
      const contadorTelefoneLimpo = data.contadorTelefone?.replace(/\D/g, "") ?? "";
      const cepLimpo = data.cep.replace(/\D/g, "");
      const cnpjLimpo = cnpjValue.replace(/\D/g, "");

      const payload: Record<string, unknown> = {
        teveContador: data.teveContador,
        teveFuncionariosUltimosDozeMeses: data.teveFuncionariosUltimosDozeMeses,
        temFuncionariosAtivos: data.temFuncionariosAtivos,
        pendencia: Number(data.pendencia),
        cnpj: cnpjLimpo,
        cep: cepLimpo,
        razaoSocial: data.razaoSocial,
        telefone: telefoneLimpo,
        uf: data.uf,
        municipio: data.municipio,
        bairro: data.bairro,
        rua: data.rua,
        numero: data.numero,
        regimeTributario: data.regimeTributario,
        codigoMunicipio: data.codigoMunicipio,
        area: data.area,
        capitalSocial: dadosCnpj.capitalSocial ?? 0,
        naturezaJuridica: dadosCnpj.naturezaJuridica ?? 0,
        fundacao: dadosCnpj.fundacao
          ? new Date(dadosCnpj.fundacao).toISOString()
          : new Date().toISOString(),
        acronimoMe: dadosCnpj.acronimoMe ?? "",
        inscricaoMunicipal: data.inscricaoMunicipal,
        temAlvara: data.temAlvara,
        registroConselhoClasse: data.registroConselhoClasse,
        descricaoAtividades: data.descricaoAtividades,
        possuiCertificadoDigital: data.possuiCertificadoDigital,
        // Backend espera sempre o objeto contadorAntigo, mesmo sem contador prévio
        contadorAntigo: {
          nome: "",
          telefone: "",
          email: "",
        },
      };

      // Preencher dados do contador antigo quando informado
      if (data.teveContador) {
        payload.contadorAntigo = {
          nome: data.contadorNome ?? "",
          telefone: contadorTelefoneLimpo,
          email: data.contadorEmail ?? "",
        };
      }

      // Adicionar campos de certificado (sempre enviar, mesmo quando false)
      payload.senhaCertificado = data.senhaCertificado ?? "";
      payload.dataVencimentoCertificado = new Date().toISOString();

      // Remover campos undefined/null do payload
      const payloadLimpo = Object.fromEntries(
        Object.entries(payload).filter(([value]) => value !== undefined && value !== null),
      );

      console.log("📤 Payload sendo enviado:", JSON.stringify(payloadLimpo, null, 2));

      const resp = await service.cadastrarTroca(payloadLimpo as TrocaContadorPayload);

      const cadastroOk =
        resp.sucesso &&
        // Quando o backend não envia campo data, consideramos sucesso pelo status 200
        ("data" in resp && resp.data
          ? (resp.data as { sucesso?: boolean }).sucesso !== false
          : true);

      if (!cadastroOk) {
        toast.error("Falha ao cadastrar troca de contador");
        return;
      }

      const docsEnviados = await enviarDocumentosObrigatorios();
      if (!docsEnviados) {
        return; // Não seguir sem documentos enviados
      }

      // Enviar certificado digital se houver
      if (data.possuiCertificadoDigital && certificadoFile && data.senhaCertificado) {
        try {
          const certificadoBase64 = await toBase64(certificadoFile);
          const certResp = await service.cadastrarCertificado({
            certificadoBase64,
            senha: data.senhaCertificado,
          });
          if (!certResp.sucesso || !("data" in certResp) || !certResp.data?.sucesso) {
            toast.warning("Cadastro salvo, mas certificado digital não foi enviado.");
          }
        } catch (error) {
          console.error("Erro ao enviar certificado:", error);
          toast.warning("Cadastro salvo, mas certificado digital não foi enviado.");
        }
      }

      await atualizarEstadoRegistro();

      toast.success("Documentos enviados. Faça login novamente para continuar.");
      navigate({ to: "/auth/login" });
    } catch (error) {
      console.error(error);
      toast.error("Erro ao registrar troca de contador");
    } finally {
      setSubmitting(false);
    }
  });

  async function handleFileUpload(tipo: DocumentoTipo, files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.size > MAX_FILE_SIZE) {
      toast.error("Arquivo excede 10MB. Escolha um PDF menor.");
      return;
    }
    if (file.type !== "application/pdf") {
      toast.error("Apenas arquivos PDF são aceitos");
      return;
    }
    const base64 = await toBase64(file);
    const documento = { pdfbase64: base64, fileName: file.name };
    setDocumentosObrigatorios((prev) =>
      prev.map((doc) => (doc.tipo === tipo ? { ...doc, file: documento } : doc)),
    );
  }

  function handleRemoveFile(tipo: DocumentoTipo) {
    setDocumentosObrigatorios((prev) =>
      prev.map((doc) => (doc.tipo === tipo ? { ...doc, file: null } : doc)),
    );
  }

  async function handleCertificadoUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.size > MAX_FILE_SIZE) {
      toast.error("Arquivo excede 10MB. Envie um certificado menor.");
      return;
    }
    // Aceitar PDF ou arquivos .p12/.pfx
    const allowedTypes = ["application/pdf", "application/x-pkcs12"];
    const allowedExtensions = [".pdf", ".p12", ".pfx"];
    const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));

    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
      toast.error("Apenas arquivos PDF ou certificados (.p12/.pfx) são aceitos");
      return;
    }
    setCertificadoFile(file);
  }

  async function enviarDocumentosObrigatorios(): Promise<boolean> {
    const faltandoObrigatorios = documentosObrigatorios.filter(
      (doc) => doc.tipo !== "defis" && !doc.file,
    );
    if (faltandoObrigatorios.length > 0) {
      toast.error("Envie todos os documentos obrigatórios em PDF antes de continuar.");
      return false;
    }

    const docsParaEnviar = documentosObrigatorios
      .filter((doc) => doc.file !== null)
      .map((doc) => doc.file as { pdfbase64: string; fileName: string });

    try {
      setEnviandoDocumentos(true);
      const docsResp = await service.enviarDocumentos(docsParaEnviar);
      if (!docsResp.sucesso || !("data" in docsResp) || !docsResp.data?.sucesso) {
        toast.error("Não foi possível enviar os documentos. Tente novamente.");
        return false;
      }

      const assinarResp = await service.assinarDocumentos();
      if (
        !assinarResp.sucesso ||
        ("data" in assinarResp && (assinarResp.data as { sucesso?: boolean })?.sucesso === false)
      ) {
        toast.warning("Documentos enviados, mas não foi possível assinar automaticamente.");
      }

      toast.success("Documentos enviados com sucesso.");
      return true;
    } finally {
      setEnviandoDocumentos(false);
    }
  }

  async function atualizarEstadoRegistro() {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) return;

    try {
      const refreshed = await authService.refresh(refreshToken);
      setSession(refreshed);
      setToken(refreshed.token);
      localStorage.setItem("token", refreshed.token);
      if (refreshed.refreshToken) {
        localStorage.setItem("refreshToken", refreshed.refreshToken);
      }
    } catch (error) {
      console.warn("Não foi possível atualizar estadoRegistro após envio de documentos:", error);
    }
  }

  function validarDocumentos(): boolean {
    const faltando = documentosObrigatorios.filter((doc) => doc.tipo !== "defis" && !doc.file);
    if (faltando.length > 0) {
      toast.error("Por favor, envie todos os documentos obrigatórios");
      return false;
    }
    return true;
  }

  async function handleBuscarCnpj() {
    const cnpjLimpo = cnpjValue.replace(/\D/g, "");
    if (cnpjLimpo.length < 14) {
      toast.error("Informe um CNPJ válido");
      return;
    }
    try {
      setLoadingCnpj(true);
      const resp = await service.buscarCnpj(cnpjLimpo);
      if (!resp.sucesso || !("data" in resp) || !resp.data) {
        toast.error("CNPJ não encontrado ou inválido");
        return;
      }
      preencherDadosCnpj(resp.data);
      setCnpjBuscado(true);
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
    if (data.telefone) {
      const telefoneMasked = maskPhoneBR(data.telefone);
      setTelefoneValue(telefoneMasked);
      setValue("telefone", data.telefone.replace(/\D/g, ""));
    }
    setValue("area", data.area ?? "");
    setValue("municipio", data.municipio ?? "");
    setValue("uf", data.estado ?? "");
    setValue("bairro", data.bairro ?? "");
    setValue("rua", data.rua ?? "");
    setValue("numero", data.numero ?? "");
    if (data.cep) {
      const cepLimpo = data.cep.replace(/\D/g, "");
      setValue("cep", cepLimpo);
    }
    setValue("codigoMunicipio", data.codigoMunicipio ?? "");
    if (data.atividadesEmpresa?.length) {
      const principal =
        data.atividadesEmpresa.find((a) => a.principal) ?? data.atividadesEmpresa[0];
      if (principal?.atividade?.descricao) {
        setValue("descricaoAtividades", principal.atividade.descricao);
      }
    }

    // Armazenar dados adicionais do CNPJ
    setDadosCnpj({
      capitalSocial: data.capitalSocial,
      naturezaJuridica: data.naturezaJuridica,
      fundacao: data.fundacao,
      acronimoMe: data.acronimoMe,
    });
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
            <section className="space-y-6">
              {!cnpjBuscado ? (
                <div className="space-y-3">
                  <Label htmlFor="cnpj">
                    CNPJ <span className="text-destructive">*</span>
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="cnpj"
                      placeholder="00.000.000/0000-00"
                      value={cnpjValue}
                      onChange={(e) => {
                        const masked = maskCnpj(e.target.value);
                        setCnpjValue(masked);
                        const limpo = masked.replace(/\D/g, "");
                        setValue("cnpj", limpo, { shouldValidate: true });
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleBuscarCnpj}
                      disabled={loadingCnpj || cnpjValue.replace(/\D/g, "").length < 14}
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
                </div>
              ) : (
                <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">CNPJ</Label>
                    <p className="text-base font-semibold">{cnpjValue}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">
                      Razão Social
                    </Label>
                    <p className="text-base font-semibold">{watch("razaoSocial")}</p>
                  </div>
                </div>
              )}

              {cnpjBuscado && (
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="space-y-3">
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
                      Telefone <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="telefone"
                      value={telefoneValue}
                      readOnly
                      className="bg-muted cursor-not-allowed"
                    />
                    {errors.telefone && <ErrorText>{errors.telefone.message}</ErrorText>}

                    <Label htmlFor="area">
                      Área <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="area"
                      readOnly
                      className="bg-muted cursor-not-allowed"
                      {...register("area")}
                    />
                    {errors.area && <ErrorText>{errors.area.message}</ErrorText>}
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="municipio">
                      Município <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="municipio"
                      readOnly={cnpjBuscado}
                      className={cnpjBuscado ? "bg-muted cursor-not-allowed" : ""}
                      {...register("municipio")}
                    />
                    {errors.municipio && <ErrorText>{errors.municipio.message}</ErrorText>}

                    <Label htmlFor="uf">
                      UF <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="uf"
                      readOnly={cnpjBuscado}
                      className={cnpjBuscado ? "bg-muted cursor-not-allowed" : ""}
                      {...register("uf")}
                    />
                    {errors.uf && <ErrorText>{errors.uf.message}</ErrorText>}

                    <Label htmlFor="bairro">
                      Bairro <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="bairro"
                      readOnly={cnpjBuscado}
                      className={cnpjBuscado ? "bg-muted cursor-not-allowed" : ""}
                      {...register("bairro")}
                    />
                    {errors.bairro && <ErrorText>{errors.bairro.message}</ErrorText>}

                    <Label htmlFor="rua">
                      Rua <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="rua"
                      readOnly={cnpjBuscado}
                      className={cnpjBuscado ? "bg-muted cursor-not-allowed" : ""}
                      {...register("rua")}
                    />
                    {errors.rua && <ErrorText>{errors.rua.message}</ErrorText>}

                    <Label htmlFor="numero">
                      Número <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="numero"
                      readOnly={cnpjBuscado}
                      className={cnpjBuscado ? "bg-muted cursor-not-allowed" : ""}
                      {...register("numero")}
                    />
                    {errors.numero && <ErrorText>{errors.numero.message}</ErrorText>}

                    <Label htmlFor="cep">
                      CEP <span className="text-destructive">*</span>
                    </Label>
                    <Controller
                      name="cep"
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="cep"
                          readOnly={cnpjBuscado}
                          className={cnpjBuscado ? "bg-muted cursor-not-allowed" : ""}
                          value={field.value ? maskZipCode(field.value) : ""}
                          onChange={(e) => {
                            const limpo = e.target.value.replace(/\D/g, "");
                            field.onChange(limpo);
                          }}
                        />
                      )}
                    />
                    {errors.cep && <ErrorText>{errors.cep.message}</ErrorText>}

                    <Label htmlFor="codigoMunicipio">
                      Código do município <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="codigoMunicipio"
                      readOnly={cnpjBuscado}
                      className={cnpjBuscado ? "bg-muted cursor-not-allowed" : ""}
                      {...register("codigoMunicipio")}
                    />
                    {errors.codigoMunicipio && (
                      <ErrorText>{errors.codigoMunicipio.message}</ErrorText>
                    )}
                  </div>
                </div>
              )}
            </section>

            {cnpjBuscado && (
              <section className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-3">
                  <Label htmlFor="regimeTributario">
                    Regime tributário <span className="text-destructive">*</span>
                  </Label>
                  <Controller
                    name="regimeTributario"
                    control={control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o regime tributário" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Simples Nacional">Simples Nacional</SelectItem>
                          <SelectItem value="Micro empresa individual (MEI)">
                            Micro empresa individual (MEI)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.regimeTributario && (
                    <ErrorText>{errors.regimeTributario.message}</ErrorText>
                  )}

                  <Label htmlFor="descricaoAtividades">
                    Descrição das atividades <span className="text-destructive">*</span>
                  </Label>
                  <Textarea id="descricaoAtividades" {...register("descricaoAtividades")} />
                  {errors.descricaoAtividades && (
                    <ErrorText>{errors.descricaoAtividades.message}</ErrorText>
                  )}

                  <Label htmlFor="inscricaoMunicipal">
                    Inscrição municipal <span className="text-destructive">*</span>
                  </Label>
                  <Input id="inscricaoMunicipal" {...register("inscricaoMunicipal")} />
                  {errors.inscricaoMunicipal && (
                    <ErrorText>{errors.inscricaoMunicipal.message}</ErrorText>
                  )}
                </div>

                <div className="space-y-3">
                  <Label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      {...register("teveContador")}
                      className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                    />{" "}
                    Teve contador anterior?
                  </Label>

                  {teveContador && (
                    <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
                      <Label>
                        Contador anterior <span className="text-destructive">*</span>
                      </Label>
                      <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                        <div>
                          <Input placeholder="Nome" {...register("contadorNome")} />
                          {errors.contadorNome && (
                            <ErrorText>{errors.contadorNome.message}</ErrorText>
                          )}
                        </div>
                        <div>
                          <Input
                            placeholder="Telefone"
                            value={contadorTelefoneValue}
                            onChange={(e) => {
                              const masked = maskPhoneBR(e.target.value);
                              setContadorTelefoneValue(masked);
                              const limpo = masked.replace(/\D/g, "");
                              setValue("contadorTelefone", limpo, { shouldValidate: true });
                            }}
                          />
                          {errors.contadorTelefone && (
                            <ErrorText>{errors.contadorTelefone.message}</ErrorText>
                          )}
                        </div>
                        <div>
                          <Input type="email" placeholder="E-mail" {...register("contadorEmail")} />
                          {errors.contadorEmail && (
                            <ErrorText>{errors.contadorEmail.message}</ErrorText>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <Label htmlFor="pendencia">
                    Sua empresa possui pendência? <span className="text-destructive">*</span>
                  </Label>
                  <Controller
                    name="pendencia"
                    control={control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma opção" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Sim</SelectItem>
                          <SelectItem value="2">Não</SelectItem>
                          <SelectItem value="3">Não sei</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.pendencia && <ErrorText>{errors.pendencia.message}</ErrorText>}

                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    <Label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        {...register("teveFuncionariosUltimosDozeMeses")}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      />{" "}
                      Teve funcionários nos últimos 12 meses
                    </Label>
                    <Label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        {...register("temFuncionariosAtivos")}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      />{" "}
                      Tem funcionários ativos
                    </Label>
                    <Label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        {...register("temAlvara")}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      />{" "}
                      Possui alvará
                    </Label>
                    <Label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        {...register("registroConselhoClasse")}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      />{" "}
                      Registro em conselho de classe
                    </Label>
                    <Label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        {...register("possuiCertificadoDigital")}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                      />{" "}
                      Possui certificado digital
                    </Label>
                  </div>

                  {possuiCertificadoDigital && (
                    <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
                      <Label>
                        Certificado digital <span className="text-destructive">*</span>
                      </Label>
                      <div className="space-y-2">
                        <Button variant="outline" asChild>
                          <label className="flex cursor-pointer items-center gap-2">
                            <FileUp className="h-4 w-4" /> Escolha o arquivo do certificado
                            <input
                              type="file"
                              className="hidden"
                              accept=".pdf,.p12,.pfx,application/pdf,application/x-pkcs12"
                              onChange={(e) => handleCertificadoUpload(e.target.files)}
                            />
                          </label>
                        </Button>
                        {certificadoFile && (
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            {certificadoFile.name}
                            <X
                              className="h-4 w-4 cursor-pointer text-destructive"
                              onClick={() => setCertificadoFile(null)}
                            />
                          </span>
                        )}
                        <Input
                          type="password"
                          placeholder="Senha do certificado"
                          {...register("senhaCertificado")}
                        />
                        {errors.senhaCertificado && (
                          <ErrorText>{errors.senhaCertificado.message}</ErrorText>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {cnpjBuscado && (
              <section className="space-y-3">
                <div className="flex items-start gap-2 rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-3">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    <strong>Atenção:</strong> Apenas arquivos em formato PDF são aceitos.
                  </p>
                </div>
                <Label>Documentos obrigatórios</Label>
                <div className="space-y-4">
                  {documentosObrigatorios.map((doc) => (
                    <div key={doc.tipo} className="flex flex-col gap-2">
                      <Label
                        htmlFor={`doc-${doc.tipo}`}
                        className="text-sm font-medium text-foreground"
                      >
                        {doc.tipo === "contrato-social" && "Contrato social (obrigatório)"}
                        {doc.tipo === "iptu" &&
                          "Comprovante de residência da empresa (IPTU) (obrigatório)"}
                        {doc.tipo === "defis" && "DEFIS (opcional)"}
                      </Label>
                      <div className="flex items-center gap-3">
                        <Button variant="outline" asChild>
                          <label className="flex cursor-pointer items-center gap-2">
                            <FileUp className="h-4 w-4" /> Escolha um arquivo
                            <input
                              id={`doc-${doc.tipo}`}
                              type="file"
                              className="hidden"
                              accept="application/pdf"
                              onChange={(e) => handleFileUpload(doc.tipo, e.target.files)}
                            />
                          </label>
                        </Button>
                        {doc.file && (
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            {doc.file.fileName}
                            <X
                              className="h-4 w-4 cursor-pointer text-destructive"
                              onClick={() => handleRemoveFile(doc.tipo)}
                            />
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="button"
                      variant="default"
                      onClick={enviarDocumentosObrigatorios}
                      disabled={enviandoDocumentos || submitting}
                    >
                      {enviandoDocumentos ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      <span className="ml-2">Enviar documentos agora</span>
                    </Button>
                    <p className="text-sm text-muted-foreground">
                      Use este botão se precisar reenviar os PDFs manualmente.
                    </p>
                  </div>
                </div>
              </section>
            )}

            {cnpjBuscado && (
              <>
                <Separator />
                <section className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">Avisos e Confirmações</h3>
                    <p className="text-sm text-muted-foreground">
                      Antes de enviar seus dados, leia atentamente as informações abaixo e confirme
                      sua concordância marcando as opções obrigatórias.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <Checkbox
                      checked={watch("concordoEnvioDados")}
                      onChange={(checked) => setValue("concordoEnvioDados", checked)}
                    >
                      Concordo com o envio dos dados
                    </Checkbox>
                    <Checkbox
                      checked={watch("cienteRecebimentoEmail")}
                      onChange={(checked) => setValue("cienteRecebimentoEmail", checked)}
                    >
                      Estou ciente sobre o recebimento do documento por email
                    </Checkbox>
                  </div>
                  {errors.concordoEnvioDados && (
                    <ErrorText>{errors.concordoEnvioDados.message}</ErrorText>
                  )}
                </section>
              </>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <Button variant="outline" asChild className="w-full sm:w-auto">
                <Link to="/status/ativacao">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Cancelar
                </Link>
              </Button>
              <Button
                disabled={submitting || !cnpjBuscado}
                onClick={onSubmit}
                className="w-full sm:w-auto gap-2"
              >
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
