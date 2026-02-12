import { useEffect, useState } from "react";
import type { SociosProLaboreDTO } from "@/DTO/pro-labore/socios";
import { GetUserCompanyService } from "@/services/api/nota-fiscal/get-user-company.service";
import { RelatorioDctfWebService } from "@/services/api/obrigacao/RelatorioDctfWebService";
import { RelatorioGuiaService } from "@/services/api/obrigacao/RelatorioGuiaService";
import { RelatorioReciboService } from "@/services/api/obrigacao/RelatorioReciboService";
import { IdEmpresaAgendadorService } from "@/services/api/pro-labore/IdEmpresaAgendadorService";
import { SociosProLaboreService } from "@/services/api/pro-labore/SociosProLaboreService";
import { httpClientInstance } from "@/services/httpClientInstance";

export type DocumentoType = "dctfweb" | "recibo" | "guia";

export function useObrigacaoModal() {
  const [isVisibleChartOptions, setIsVisibleChartOptions] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState<DocumentoType | "all" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [temsocio, setTemSocio] = useState(true);
  const [idEmpresa, setIdEmpresa] = useState<number | undefined>(undefined);
  const [socios, setSocios] = useState<SociosProLaboreDTO[]>([]);
  const [agendadorProlabore, setAgendadorProlabore] = useState<number | undefined>(undefined);
  const getUserCompanyService = new GetUserCompanyService();
  const sociosProLaboreService = new SociosProLaboreService();
  const idEmpresaAgendadorService = new IdEmpresaAgendadorService();
  const relatorioDctfWebService = new RelatorioDctfWebService(httpClientInstance);
  const relatorioReciboService = new RelatorioReciboService(httpClientInstance);
  const relatorioGuiaService = new RelatorioGuiaService(httpClientInstance);

  const [pdfUrls, setPdfUrls] = useState<{
    dctfweb?: string;
    recibo?: string;
    guia?: string;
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

  const gerarDocumento = async (tipo: DocumentoType, mes: number, ano: number) => {
    setLoading(tipo);
    setError(null);

    try {
      let url: string;

      switch (tipo) {
        case "dctfweb":
          url = await relatorioDctfWebService.exec({ mes, ano });
          setPdfUrls((prev) => ({ ...prev, dctfweb: url }));
          break;
        case "recibo":
          url = await relatorioReciboService.exec({ mes, ano });
          setPdfUrls((prev) => ({ ...prev, recibo: url }));
          break;
        case "guia":
          url = await relatorioGuiaService.exec({ mes, ano });
          setPdfUrls((prev) => ({ ...prev, guia: url }));
          break;
      }

      return url;
    } catch (err) {
      console.error("erro");
      // setError(`Erro ao gerar ${getNomeDocumento(tipo)}, ${err}`);
      throw err;
    } finally {
      setLoading(null);
    }
  };

  const gerarDocumentos = async (mes: number, ano: number) => {
    setLoading("all");
    setError(null);

    try {
      const [dctfweb, recibo, guia] = await Promise.all([
        relatorioDctfWebService.exec({ mes, ano }),
        relatorioReciboService.exec({ mes, ano }),
        relatorioGuiaService.exec({ mes, ano }),
      ]);

      setPdfUrls({
        dctfweb,
        recibo,
        guia,
      });

      return { dctfweb, recibo, guia };
    } catch (err) {
      setError("Erro ao gerar documentos");
      throw err;
    } finally {
      setLoading(null);
    }
  };

  const isLoading = (tipo: DocumentoType | "all" | null): boolean => {
    return loading === tipo;
  };

  return {
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    loading,
    isLoading,
    error,
    temsocio,
    socios,
    agendadorProlabore,
    pdfUrls,
    clearPdf,
    gerarDocumento,
    gerarDocumentos,
    isVisibleChartOptions,
    setIsVisibleChartOptions,
    idEmpresa,
  };
}
