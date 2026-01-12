import { keepPreviousData, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { addDays, endOfMonth, format, startOfMonth } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { PeriodSelection } from "@/components/consulta-nf-boleto/FilterByPeriod";
import type { CompanyFoundDTO } from "@/DTO/company";
import type { BoletoEmitidoDTO, DetailsNFDTO, NotaFiscalDTO } from "@/DTO/nota-fiscal/lista-nf";
import { DetailsNFService } from "@/services/api/nota-fiscal/detailsNF.service";
import { ListNFService, type RequestParams } from "@/services/api/nota-fiscal/listNF.service";
import { httpClientInstance } from "@/services/httpClientInstance";
import { useSessionStore } from "@/store/session";
import { SearchCompanyService } from "./searchCompany.service";
import { ListaAgendadaNFResponse, ListaNFAgendadasService } from "@/services/api/nota-fiscal/lista-nf-agendada.service";
import { SendNFByWhatsAppService } from "@/services/api/nota-fiscal/link-nf.service";
import { CancelarNFService } from "@/services/api/nota-fiscal/cancelar-nf.service";

type LoadingState = {
  type:
  | "nf-whatsapp"
  | "nf-email"
  | "boleto-whatsapp"
  | "boleto-email"
  | "download"
  | "boleto-download"
  | "cancel"
  | "reemitir";
  id: string | number;
} | null;

export function useListNFModel() {
  const queryClient = useQueryClient();
  const { token } = useSessionStore();
  const [isCancelling, setIsCancelling] = useState(false);
  const [loadingAction, setLoadingAction] = useState<LoadingState>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodSelection>(() => {
    const today = new Date();
    return {
      title: "Mensal" as const,
      period: {
        dataInicio: startOfMonth(today),
        dataFim: endOfMonth(today),
      },
    };
  });
  const [search, setSearch] = useState("");
  const [totalValid, setTotalValid] = useState(0);
  const [totalCancelled, setTotalCancelled] = useState(0);
  const [listaAgendados, setListaAgendada] = useState<ListaAgendadaNFResponse[]>([]);

  const pageLimit = 100000;

  // Inicialize os serviços
  const listNFService = new ListNFService(httpClientInstance);
  const detailsNFService = new DetailsNFService(httpClientInstance);
  const searchCompanyService = new SearchCompanyService(httpClientInstance);
  const listaNFAgendadasService = new ListaNFAgendadasService(httpClientInstance)
  const sendNFByWhatsAppService = new SendNFByWhatsAppService(httpClientInstance)
  const cancelarNFService = new CancelarNFService(httpClientInstance)

  // Função para buscar notas fiscais
  const fetchNotasFiscais = async ({ pageParam = 1 }: { pageParam?: number }) => {
    try {
      const params: RequestParams = {
        page: pageParam,
        limit: pageLimit,
        search: search || undefined,
        dataInicio: selectedPeriod.period.dataInicio,
        dataFim: selectedPeriod.period.dataFim,
      };

      const response = await listNFService.exec(params);

      const formatted = response.list.map((nf: NotaFiscalDTO) => {
        // Mapear status numérico para string (igual ao app)
        const statusMap = {
          0: "PENDING",
          1: "EMITIDA",
          3: "CANCELED",
        };

        return {
          id: nf.id?.toString() || "",
          numeroNota: nf.numeroNota?.toString() || nf.numeroNota?.toString() || "",
          nomeCliente: nf.tomadorNome
            ? nf.tomadorNome
              .split(" ")
              .map((w: string) =>
                w.length <= 1 ? w : w[0].toUpperCase() + w.slice(1).toLowerCase(),
              )
              .join(" ")
            : nf.nomeCliente || "",
          dataEmissao: nf.dataEmissao || new Date().toISOString(),
          status: statusMap[nf.status as keyof typeof statusMap] || "PENDING",
          servico_Valores_ValorLiquidoNfse: nf.servico_Valores_ValorLiquidoNfse || 0,
          boletosEmitidos: Array.isArray(nf.boletosEmitidos)
            ? nf.boletosEmitidos.map((boleto: BoletoEmitidoDTO) => ({
              emitidoEm: boleto.emitidoEm || new Date().toISOString(),
              pdfUrl: boleto.pdfUrl || "",
              codigoBarra: boleto.codigoBarra || "",
            }))
            : [],
          clienteId: nf.clienteId || `cli_${nf.id}`,
          tomadorNome: nf.tomadorNome,
          discriminacao: nf.discriminacao,
          valorServico: nf.valorServico || nf.valor,
          razaoSocialTomador: nf.razaoSocialTomador || nf.tomadorNome,
          cnpjPrestador: nf.cnpjPrestador,
        };
      });

      // Buscar notas agendadas (se necessário)
      try {
        const agendadasResponse = await listaNFAgendadasService.exec();
        setListaAgendada(agendadasResponse);
      } catch (error) {
        console.error("Erro ao buscar notas agendadas:", error);
      }

      return {
        data: formatted,
        nextPage: pageParam + 1,
        totalPages: Math.ceil(response.total / pageLimit),
        totalValid: response.totalValidado,
        totalCancelled: response.total - response.totalValidado,
      };
    } catch (error: unknown) {
      console.error("❌ Erro no fetchNotasFiscais:", error);
      if (error instanceof Error) {
        toast.error(error.message || "Erro ao carregar notas fiscais");
      }

      throw error;
    }
  };

  const { data, fetchNextPage, hasNextPage, isFetching, isFetchingNextPage, refetch } =
    useInfiniteQuery({
      queryKey: ["notas-fiscais", selectedPeriod, search],
      queryFn: fetchNotasFiscais,
      initialPageParam: 1,
      placeholderData: keepPreviousData,
      getNextPageParam: (lastPage) =>
        lastPage.nextPage <= lastPage.totalPages ? lastPage.nextPage : undefined,
    });

  useEffect(() => {
    if (data?.pages && data.pages.length > 0) {
      const firstPage = data.pages[0];
      setTotalValid(firstPage.totalValid);
      setTotalCancelled(firstPage.totalCancelled);
    }
  }, [data]);

  const notas = useMemo(() => {
    const rawNotas = data?.pages.flatMap((p) => p.data) ?? [];

    return rawNotas.map((nota) => ({
      ...nota,
      status: (() => {
        if (nota.status === "0") return "PENDING";
        if (nota.status === "1") return "EMITIDA";
        if (nota.status === "3") return "CANCELED";
        return nota.status as "EMITIDA" | "CANCELED" | "PENDING";
      })(),
      servico_Valores_ValorLiquidoNfse: Number(nota.servico_Valores_ValorLiquidoNfse) || 0,
      boletosEmitidos: Array.isArray(nota.boletosEmitidos) ? nota.boletosEmitidos : [],
    }));
  }, [data]);

  const handleEndReached = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const fetchRequisicao = async (id: number) => {
    try {
      const notaDetails = await detailsNFService.exec(id);
      //console.log("notaDetails", notaDetails)
      const companyData = await searchCompanyService.exec(notaDetails.cnpjPrestador);

      return { notaDetails, data: companyData };
    } catch (error) {
      console.error("Erro ao buscar detalhes:", error);
      throw error;
    }
  };

  const formatToBRL = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return {
        dateFormat: format(date, "dd/MM/yyyy"),
        timeFormat: format(date, "HH:mm"),
      };
    } catch {
      return { dateFormat: "Data inválida", timeFormat: "" };
    }
  };

  // feito
  const handleShareViaWhatsApp = async (id: number) => {
    setLoadingAction({ type: "nf-whatsapp", id });

    try {
      const { notaDetails, data: companyData } = await fetchRequisicao(id);
      const detalhesNF = notaDetails as DetailsNFDTO;
      const detalhesEmpresa = companyData as CompanyFoundDTO;

      const dataFormatada = formatDate(String(detalhesNF?.dataEmissao)).dateFormat;
      const valorServico = formatToBRL(detalhesNF?.valorServico || 0);

      const response = await sendNFByWhatsAppService.exec(id)

      let mensagemParaCliente = `🏢 ${detalhesEmpresa?.razaoSocial || "Empresa"} - Prestação de Serviços\n`;
      mensagemParaCliente += `Olá ${detalhesNF?.razaoSocialTomador}!👋 \n\n`;
      mensagemParaCliente += `🏢 Segue a Nota Fiscal referente à prestação de serviços ${detalhesNF?.discriminacao}, conforme Nota Fiscal nº ${detalhesNF?.numero}, emitida em ${dataFormatada}, no valor de ${valorServico}. \n`;
      mensagemParaCliente += `📄 Nota fiscal disponível está disponível aqui: ${response}\n\n`;
      mensagemParaCliente +=
        "Em caso de dúvidas sobre o serviço prestado, entre em contato conosco antes do vencimento com o prestador de serviços.\n\n";
      mensagemParaCliente += `Atenciosamente,\n`;
      mensagemParaCliente += `Equipe ${detalhesEmpresa?.razaoSocial || "Empresa"}!\n\n`;
      mensagemParaCliente += "🔹 Powered by LYBBER Contabilidade Digital\n";
      mensagemParaCliente +=
        "Essa experiência foi gerada pela LYBBER – Contabilidade Digital, uma plataforma inteligente que automatiza emissão de notas, geração de boletos e gestão contábil para empresas que buscam agilidade e tecnologia.\n\n";
      mensagemParaCliente += "www.lybber.com.br";

      const url = `https://wa.me/?text=${encodeURIComponent(mensagemParaCliente)}`;
      window.open(url, "_blank");

      toast.success("Nota enviada por WhatsApp com sucesso!");
    } catch (err) {
      console.error(err);
      console.error("Erro ao enviar NF via WhatsApp:", err);
      toast.error("Erro ao enviar por WhatsApp. Se o erro persistir contate o suporte.");
    } finally {
      setLoadingAction(null);
    }
  };

  // feito
  const handleShareViaEmail = async (id: number) => {
    setLoadingAction({ type: "nf-email", id });

    try {
      const { notaDetails, data: companyData } = await fetchRequisicao(id);
      const detalhesNF = notaDetails as DetailsNFDTO;
      const detalhesEmpresa = companyData as CompanyFoundDTO;

      const dataFormatada = formatDate(String(detalhesNF?.dataEmissao)).dateFormat;
      const valorServico = formatToBRL(detalhesNF?.valorServico || 0);

      const response = await sendNFByWhatsAppService.exec(id)

      let mensagemParaCliente = `🏢 ${detalhesEmpresa?.razaoSocial || "Empresa"} - Prestação de Serviços\n`;
      mensagemParaCliente += `Olá ${detalhesNF?.razaoSocialTomador}!👋 \n\n`;
      mensagemParaCliente += `🏢 Segue a Nota fiscal referente à prestação de serviços ${detalhesNF?.discriminacao}, conforme Nota Fiscal nº ${detalhesNF?.numero}, emitida em ${dataFormatada}, no valor de ${valorServico}. \n`;
      mensagemParaCliente += `📄 Nota fiscal disponível está disponível aqui: ${response}\n\n`;
      mensagemParaCliente += "Em caso de dúvidas sobre o serviço prestado, entre em contato conosco antes do vencimento com o prestador de serviços.\n\n";
      mensagemParaCliente += `Atenciosamente,\n`;
      mensagemParaCliente += `Equipe ${detalhesEmpresa?.razaoSocial || "Empresa"}!\n\n`;
      mensagemParaCliente += "🔹 Powered by LYBBER Contabilidade Digital\n";
      mensagemParaCliente += "Essa experiência foi gerada pela LYBBER – Contabilidade Digital, uma plataforma inteligente que automatiza emissão de notas, geração de boletos e gestão contábil para empresas que buscam agilidade e tecnologia.\n\n";
      mensagemParaCliente += "www.lybber.com.br";

      const subject = `Nota Fiscal ${detalhesNF?.numero}`;
      const body = mensagemParaCliente;

      await new Promise(resolve => setTimeout(resolve, 800));

      const gmailLink =
        `https://mail.google.com/mail/?view=cm&fs=1` +
        `&su=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

      window.open(gmailLink, "_blank");

    } catch (error) {
      console.error("Falha ao compartilhar via E-mail:", error);

      if (error instanceof Error) {
        toast.error(`Erro: ${error.message}`);
      } else {
        toast.error("Não foi possível preparar o e-mail.");
      }
    } finally {
      setLoadingAction(null);
    }
  };

  // feito
  const handleDownloadNotaFiscal = async (id: number) => {
    setLoadingAction({ type: "download", id });
    console.log("id", id)
    try {
      const { notaDetails } = await fetchRequisicao(id);
      const detalhesNF = notaDetails as DetailsNFDTO;

      // Buscar o PDF diretamente como blob
      const response = await httpClientInstance.request<Blob>({
        url: `/notas/BaixaPdfNota/${id}`,
        method: "get",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/pdf",
        },
        responseType: "blob", // Isso é importante para receber o blob
      });

      // Verificar se temos uma resposta válida
      if (!response) {
        throw new Error("Falha ao baixar o PDF.");
      }

      let blob: Blob;

      if (response instanceof Blob) {
        blob = response;
      } else {
        // Último recurso: tentar criar blob do que veio
        blob = new Blob([response], { type: "application/pdf" });
      }

      const pdfUrl = URL.createObjectURL(blob);

      // Criar link de download automático
      const downloadLink = document.createElement("a");
      downloadLink.href = pdfUrl;
      downloadLink.download = `Nota_Fiscal_${detalhesNF?.numero || id}.pdf`;

      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      // Pequeno delay para garantir que o download começou
      await new Promise(resolve => setTimeout(resolve, 500));

      toast.success("PDF baixado com sucesso!");

      setTimeout(() => {
        URL.revokeObjectURL(pdfUrl);
      }, 60000);
      setLoadingAction(null);

    } catch (error) {
      console.error("Falha ao fazer o download da nota:", error);

      // Mensagem mais específica baseada no erro
      if (error instanceof Error) {

        toast.error("Falha ao fazer o download da nota");
      }

    };
  };

  //feito
  const handleSendBoletoWhatsApp = async (id: number, link: string) => {
    setLoadingAction({ type: "boleto-whatsapp", id: link });
    console.log("id", id, "link", link)
    try {
      const { notaDetails, data: companyData } = await fetchRequisicao(id);
      const detalhesNF = notaDetails as DetailsNFDTO;
      const detalhesEmpresa = companyData as CompanyFoundDTO;

      const dataVencimento = addDays(new Date(detalhesNF?.dataEmissao ?? Date.now()), 3);
      const dataFormatada = formatDate(String(detalhesNF?.dataEmissao)).dateFormat;
      const dataVencimentoFormatada = formatDate(dataVencimento.toISOString()).dateFormat;
      const valorServico = formatToBRL(detalhesNF?.valorServico || 0);

      let mensagemParaCliente = `🏢 ${detalhesEmpresa?.razaoSocial || "Empresa"} - Prestação de Serviços\n`;
      mensagemParaCliente += `Olá ${detalhesNF?.razaoSocialTomador}!👋 \n\n`;
      mensagemParaCliente += `🏢 Segue o boleto referente à prestação de serviços ${detalhesNF?.discriminacao}, conforme Nota Fiscal nº ${detalhesNF?.numero}, emitida em ${dataFormatada} com vencimento em ${dataVencimentoFormatada}, no valor de ${valorServico}. \n`;
      mensagemParaCliente += `📄 O boleto está disponível aqui: ${link}\n\n`;
      mensagemParaCliente +=
        "Em caso de dúvidas sobre o serviço prestado, entre em contato conosco antes do vencimento com o prestador de serviços.\n\n";
      mensagemParaCliente += `Atenciosamente,\n`;
      mensagemParaCliente += `Equipe ${detalhesEmpresa?.razaoSocial || "Empresa"}!\n\n`;
      mensagemParaCliente += "🔹 Powered by LYBBER Contabilidade Digital\n";
      mensagemParaCliente +=
        "Essa experiência foi gerada pela LYBBER – Contabilidade Digital, uma plataforma inteligente que automatiza emissão de notas, geração de boletos e gestão contábil para empresas que buscam agilidade e tecnologia.\n\n";
      mensagemParaCliente += "www.lybber.com.br";

      const url = `https://wa.me/?text=${encodeURIComponent(mensagemParaCliente)}`;
      window.open(url, "_blank");

      toast.success("Boleto enviado por WhatsApp com sucesso!");
    } catch (err) {
      console.error("Erro ao enviar boleto via WhatsApp:", err);
      toast.error("Erro ao enviar boleto. Se o erro persistir, contate o suporte.");
    } finally {
      setLoadingAction(null);
    }
  };

  // feito
  const handleSendBoletoEmail = async (link: string, id: number) => {
    setLoadingAction({ type: "boleto-email", id: link });

    try {
      const { notaDetails, data: companyData } = await fetchRequisicao(id);
      const detalhesNF = notaDetails as DetailsNFDTO;
      const detalhesEmpresa = companyData as CompanyFoundDTO;

      const dataVencimento = addDays(new Date(detalhesNF?.dataEmissao ?? Date.now()), 3);
      const dataFormatada = formatDate(String(detalhesNF?.dataEmissao)).dateFormat;
      const dataVencimentoFormatada = formatDate(dataVencimento.toISOString()).dateFormat;
      const valorServico = formatToBRL(detalhesNF?.valorServico || 0);

      let mensagemParaCliente = `🏢 ${detalhesEmpresa?.razaoSocial || "Empresa"} - Prestação de Serviços\n`;
      mensagemParaCliente += `Olá ${detalhesNF?.razaoSocialTomador}!👋 \n\n`;
      mensagemParaCliente += `🏢 Segue o boleto referente à prestação de serviços ${detalhesNF?.discriminacao}, conforme Nota Fiscal nº ${detalhesNF?.numero}, emitida em ${dataFormatada} com vencimento em ${dataVencimentoFormatada}, no valor de ${valorServico}. \n`;
      mensagemParaCliente += `${link}\n\n`;
      mensagemParaCliente +=
        "Em caso de dúvidas sobre o serviço prestado, entre em contato conosco antes do vencimento com o prestador de serviços.\n\n";
      mensagemParaCliente += `Atenciosamente,\n`;
      mensagemParaCliente += `Equipe ${detalhesEmpresa?.razaoSocial || "Empresa"}!\n\n`;
      mensagemParaCliente += "🔹 Powered by LYBBER Contabilidade Digital\n";
      mensagemParaCliente +=
        "Essa experiência foi gerada pela LYBBER – Contabilidade Digital, uma plataforma inteligente que automatiza emissão de notas, geração de boletos e gestão contábil para empresas que buscam agilidade e tecnologia.\n\n";
      mensagemParaCliente += "www.lybber.com.br";

      const subject = `Nota Fiscal ${detalhesNF?.numero}`;
      const body = mensagemParaCliente;

      await new Promise(resolve => setTimeout(resolve, 800));

      const gmailLink =
        `https://mail.google.com/mail/?view=cm&fs=1` +
        `&su=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

      window.open(gmailLink, "_blank");
    } catch (error) {
      console.error("Falha ao compartilhar via E-mail:", error);
      toast.error("Não foi possível preparar o e-mail.");
    } finally {
      setLoadingAction(null);
    }
  };

  // feito
  const handleDownloadBoleto = async (link: string, id: number,) => {
    setLoadingAction({ type: "boleto-download", id });
    console.log("id", id, "link", link)
    try {
      const { notaDetails } = await fetchRequisicao(id);
      const detalhesNF = notaDetails as DetailsNFDTO;

      let blob: Blob;

      if (link instanceof Blob) {
        blob = link;
      } else {
        // Último recurso: tentar criar blob do que veio
        blob = new Blob([link], { type: "application/pdf" });
      }

      const pdfUrl = URL.createObjectURL(blob);

      // Criar link de download automático
      const downloadLink = document.createElement("a");
      downloadLink.href = pdfUrl;
      downloadLink.download = `Boleto_${detalhesNF?.numero || id}.pdf`;

      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      // Pequeno delay para garantir que o download começou
      await new Promise(resolve => setTimeout(resolve, 500));

      toast.success("PDF baixado com sucesso!");

      setTimeout(() => {
        URL.revokeObjectURL(pdfUrl);
      }, 60000);
      setLoadingAction(null);

    } catch (error) {
      console.error("Falha ao fazer o download da nota:", error);

      // Mensagem mais específica baseada no erro
      if (error instanceof Error) {

        toast.error("Falha ao fazer o download da nota");
      }

    };
  };

  const handleCancelSuccess = () => {
    toast.success("Nota fiscal cancelada com sucesso!");
    queryClient.invalidateQueries({
      queryKey: ["notas-fiscais"],
    });
    refetch();
  };

  const handleReemissaoBoletoSuccess = () => {
    toast.success("Boleto reemitido com sucesso! Atualizando lista...");
    queryClient.invalidateQueries({
      queryKey: ["notas-fiscais"],
    });
    refetch();
  };

  const getUltimoBoleto = (boletosEmitidos: BoletoEmitidoDTO[]) => {
    if (!boletosEmitidos || boletosEmitidos.length === 0) {
      return null;
    }
    const boletosOrdenados = [...boletosEmitidos].sort((a, b) => {
      const dateA = a.emitidoEm ? new Date(a.emitidoEm).getTime() : 0;
      const dateB = b.emitidoEm ? new Date(b.emitidoEm).getTime() : 0;
      return dateB - dateA;
    });
    return boletosOrdenados[0];
  };

  const handleCancelNotaFiscal = async (numeroNota: number) => {
    setIsCancelling(true);
    await cancelarNFService.exec(numeroNota)
    setIsCancelling(false);
  };

  const handleReemitirBoleto = async (id: number, descricao: string) => {
    setLoadingAction({ type: "reemitir", id });

    try {
      // Simulação - substitua pela chamada real
      await httpClientInstance.request({
        url: `/boletos/reemitir`,
        method: "post",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        data: {
          notaFiscalId: id,
          descricao,
          metodoPagamento: "boleto",
        },
      });

      handleReemissaoBoletoSuccess();
      toast.success("Boleto reemitido com sucesso!");
    } catch (error: unknown) {
      console.error("❌ Erro ao reemitir boleto:", error);
      if (error instanceof Error) {
        toast.error(error.message || "Erro ao reemitir boleto.");
      }
    } finally {
      setLoadingAction(null);
    }
  };

  return {
    notas,
    handleEndReached,
    isFetching,
    isFetchingNextPage,
    refetch,
    totalValid,
    totalCancelled,
    selectedPeriod,
    setSelectedPeriod,
    search,
    setSearch,
    loadingAction,
    handleShareViaEmail,
    handleShareViaWhatsApp,
    handleDownloadNotaFiscal,
    handleSendBoletoWhatsApp,
    handleSendBoletoEmail,
    handleDownloadBoleto,
    handleCancelSuccess,
    isCancelling,
    setIsCancelling,
    listaAgendados,
    handleReemissaoBoletoSuccess,
    handleCancelNotaFiscal: (id: number) => {
      handleCancelNotaFiscal(id);
    },
    handleReemitirBoleto: (id: number, descricao: string) => {
      handleReemitirBoleto(id, descricao);
    },
    getUltimoBoleto,
  };
}
