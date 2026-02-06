import { useEffect, useState } from "react";
import type { SociosProLaboreDTO } from "@/DTO/pro-labore/socios";
import { GetUserCompanyService } from "@/services/api/nota-fiscal/get-user-company.service";
import { IdEmpresaAgendadorService } from "@/services/api/pro-labore/IdEmpresaAgendadorService";
import { RelatorioEnvelopePagamentoService } from "@/services/api/pro-labore/RelatorioEnvelopePagamentoService";
import { RelatorioLiquidoCalculoService } from "@/services/api/pro-labore/RelatorioLiquidoCalculoService";
import { RelatorioRelacaoCalculoService } from "@/services/api/pro-labore/RelatorioRelacaoCalculoService";
import { SociosProLaboreService } from "@/services/api/pro-labore/SociosProLaboreService";
import { httpClientInstance } from "@/services/httpClientInstance";

export function useDocumentosModal() {
  const [isVisibleChartOptions, setIsVisibleChartOptions] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [temsocio, setTemSocio] = useState(true);
  const [idEmpresa, setIdEmpresa] = useState<number | undefined>(undefined);
  const [socios, setSocios] = useState<SociosProLaboreDTO[]>([]);
  const [agendadorProlabore, setAgendadorProlabore] = useState<number | undefined>(undefined);
  const getUserCompanyService = new GetUserCompanyService();
  const sociosProLaboreService = new SociosProLaboreService();
  const idEmpresaAgendadorService = new IdEmpresaAgendadorService();
  const relatorioEnvelopePagamentoService = new RelatorioEnvelopePagamentoService(
    httpClientInstance,
  );
  const relatorioRelacaoCalculoService = new RelatorioRelacaoCalculoService(httpClientInstance);
  const relatorioLiquidoCalculoService = new RelatorioLiquidoCalculoService(httpClientInstance);

  const [pdfUrls, setPdfUrls] = useState<{
    envelope?: string;
    relacao?: string;
    relatorio?: string;
  }>({});

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    const fetchSocio = async () => {
      try {
        const response = await getUserCompanyService.exec();
        setTemSocio(response.numeroSociosProlabore > 0);
        setIdEmpresa(response.id);

        const responseSocios = await sociosProLaboreService.exec();

        if (Array.isArray(responseSocios)) {
          setSocios(responseSocios);
        } else {
          setSocios([responseSocios]);
        }

        const responseIdEmpresaAgendador = await idEmpresaAgendadorService.exec();
        setIdEmpresa(responseIdEmpresaAgendador.empresaId);
        setAgendadorProlabore(responseIdEmpresaAgendador.diaPeriodoCalculo);
      } catch (err) {
        console.error("Erro ao buscar dados:", err);
        setError("Erro ao carregar dados da empresa");
      }
    };
    fetchSocio();
  }, []);

  const clearPdf = () => {
    setPdfUrls({});
    setError(null);
  };

  const gerarDocumentos = async (mes: number, ano: number) => {
    setLoading(true);
    setError(null);

    try {
      const [envelope, relacao, relatorio] = await Promise.all([
        relatorioEnvelopePagamentoService.exec({ mes, ano }),
        relatorioRelacaoCalculoService.exec({ mes, ano }),
        relatorioLiquidoCalculoService.exec({ mes, ano }),
      ]);

      setPdfUrls({
        envelope,
        relacao,
        relatorio,
      });

      return { envelope, relacao, relatorio };
    } catch (err) {
      setError("Erro ao gerar documentos");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    loading,
    error,
    temsocio,
    socios,
    agendadorProlabore,
    pdfUrls,
    clearPdf,
    gerarDocumentos,
    isVisibleChartOptions,
    setIsVisibleChartOptions,
    idEmpresa,
  };
}
