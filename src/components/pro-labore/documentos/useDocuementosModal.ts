// import { useEffect, useState } from "react";
// import type { SociosProLaboreDTO } from "@/DTO/pro-labore/socios";
// import { GetUserCompanyService } from "@/services/api/nota-fiscal/get-user-company.service";
// import { IdEmpresaAgendadorService } from "@/services/api/pro-labore/IdEmpresaAgendadorService";
// import { RelatorioEnvelopePagamentoService } from "@/services/api/pro-labore/RelatorioEnvelopePagamentoService";
// import { RelatorioLiquidoCalculoService } from "@/services/api/pro-labore/RelatorioLiquidoCalculoService";
// import { RelatorioRelacaoCalculoService } from "@/services/api/pro-labore/RelatorioRelacaoCalculoService";
// import { SociosProLaboreService } from "@/services/api/pro-labore/SociosProLaboreService";
// import { httpClientInstance } from "@/services/httpClientInstance";

// export type DocumentoType = "envelope" | "relacao" | "relatorio";

// export function useDocumentosModal() {
//   const [isVisibleChartOptions, setIsVisibleChartOptions] = useState(false);
//   const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
//   const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
//   const [loading, setLoading] = useState<DocumentoType | "all" | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [temsocio, setTemSocio] = useState(true);
//   const [idEmpresa, setIdEmpresa] = useState<number | undefined>(undefined);
//   const [socios, setSocios] = useState<SociosProLaboreDTO[]>([]);
//   const [agendadorProlabore, setAgendadorProlabore] = useState<number | undefined>(undefined);
//   const getUserCompanyService = new GetUserCompanyService();
//   const sociosProLaboreService = new SociosProLaboreService();
//   const idEmpresaAgendadorService = new IdEmpresaAgendadorService();
//   const relatorioEnvelopePagamentoService = new RelatorioEnvelopePagamentoService(
//     httpClientInstance,
//   );
//   const relatorioRelacaoCalculoService = new RelatorioRelacaoCalculoService(httpClientInstance);
//   const relatorioLiquidoCalculoService = new RelatorioLiquidoCalculoService(httpClientInstance);

//   const [pdfUrls, setPdfUrls] = useState<{
//     envelope?: string;
//     relacao?: string;
//     relatorio?: string;
//   }>({});

//   // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
//   useEffect(() => {
//     const fetchSocio = async () => {
//       try {
//         const response = await getUserCompanyService.exec();
//         setTemSocio(response.numeroSociosProlabore > 0);
//         setIdEmpresa(response.id);

//         const responseSocios = await sociosProLaboreService.exec();

//         if (Array.isArray(responseSocios)) {
//           setSocios(responseSocios);
//         } else {
//           setSocios([responseSocios]);
//         }

//         const responseIdEmpresaAgendador = await idEmpresaAgendadorService.exec();
//         setIdEmpresa(responseIdEmpresaAgendador.empresaId);
//         setAgendadorProlabore(responseIdEmpresaAgendador.diaPeriodoCalculo);
//       } catch (err) {
//         console.error("Erro ao buscar dados:", err);
//         setError("Erro ao carregar dados da empresa");
//       }
//     };
//     fetchSocio();
//   }, []);

//   const clearPdf = () => {
//     setPdfUrls({});
//     setError(null);
//   };

//   const gerarDocumento = async (tipo: DocumentoType, mes: number, ano: number) => {
//     setLoading(tipo);
//     setError(null);

//     try {
//       let url: string;

//       switch (tipo) {
//         case "envelope":
//           url = await relatorioEnvelopePagamentoService.exec({ mes, ano });
//           setPdfUrls((prev) => ({ ...prev, envelope: url }));
//           break;
//         case "relacao":
//           url = await relatorioRelacaoCalculoService.exec({ mes, ano });
//           setPdfUrls((prev) => ({ ...prev, relacao: url }));
//           break;
//         case "relatorio":
//           url = await relatorioLiquidoCalculoService.exec({ mes, ano });
//           setPdfUrls((prev) => ({ ...prev, relatorio: url }));
//           break;
//       }

//       return url;
//     } catch (err) {
//       setError(`Erro ao gerar ${getNomeDocumento(tipo)}, ${err}`);
//       throw err;
//     } finally {
//       setLoading(null);
//     }
//   };

//   const gerarDocumentos = async (mes: number, ano: number) => {
//     setLoading("all");
//     setError(null);

//     try {
//       const [envelope, relacao, relatorio] = await Promise.all([
//         relatorioEnvelopePagamentoService.exec({ mes, ano }),
//         relatorioRelacaoCalculoService.exec({ mes, ano }),
//         relatorioLiquidoCalculoService.exec({ mes, ano }),
//       ]);

//       setPdfUrls({
//         envelope,
//         relacao,
//         relatorio,
//       });

//       return { envelope, relacao, relatorio };
//     } catch (err) {
//       setError("Erro ao gerar documentos");
//       throw err;
//     } finally {
//       setLoading(null);
//     }
//   };

//   const getNomeDocumento = (tipo: DocumentoType): string => {
//     switch (tipo) {
//       case "envelope":
//         return "Envelope de Pagamento";
//       case "relacao":
//         return "Relação de Cálculo";
//       case "relatorio":
//         return "Relatório Líquido";
//       default:
//         return "Documento";
//     }
//   };

//   const isLoading = (tipo: DocumentoType | "all" | null): boolean => {
//     return loading === tipo;
//   };

//   return {
//     selectedMonth,
//     setSelectedMonth,
//     selectedYear,
//     setSelectedYear,
//     loading,
//     isLoading,
//     error,
//     temsocio,
//     socios,
//     agendadorProlabore,
//     pdfUrls,
//     clearPdf,
//     gerarDocumento,
//     gerarDocumentos,
//     isVisibleChartOptions,
//     setIsVisibleChartOptions,
//     idEmpresa,
//   };
// }

import { useEffect, useState } from "react";
import type { SociosProLaboreDTO } from "@/DTO/pro-labore/socios";
import { GetUserCompanyService } from "@/services/api/nota-fiscal/get-user-company.service";
import { IdEmpresaAgendadorService } from "@/services/api/pro-labore/IdEmpresaAgendadorService";
import { RelatorioDctfWebService } from "@/services/api/pro-labore/RelatorioDctfWebService";
import { RelatorioEnvelopePagamentoService } from "@/services/api/pro-labore/RelatorioEnvelopePagamentoService";
import { RelatorioGuiaService } from "@/services/api/pro-labore/RelatorioGuiaService";
import { RelatorioLiquidoCalculoService } from "@/services/api/pro-labore/RelatorioLiquidoCalculoService";
import { RelatorioReciboService } from "@/services/api/pro-labore/RelatorioReciboService";
import { RelatorioRelacaoCalculoService } from "@/services/api/pro-labore/RelatorioRelacaoCalculoService";
import { SociosProLaboreService } from "@/services/api/pro-labore/SociosProLaboreService";
import { httpClientInstance } from "@/services/httpClientInstance";

export type DocumentoType = "envelope" | "relacao" | "relatorio" | "dctfweb" | "recibo" | "guia";

export function useDocumentosModal() {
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
  const relatorioEnvelopePagamentoService = new RelatorioEnvelopePagamentoService(
    httpClientInstance,
  );
  const relatorioRelacaoCalculoService = new RelatorioRelacaoCalculoService(httpClientInstance);
  const relatorioLiquidoCalculoService = new RelatorioLiquidoCalculoService(httpClientInstance);
  const relatorioDctfWebService = new RelatorioDctfWebService(httpClientInstance);
  const relatorioReciboService = new RelatorioReciboService(httpClientInstance);
  const relatorioGuiaService = new RelatorioGuiaService(httpClientInstance);

  const [pdfUrls, setPdfUrls] = useState<{
    envelope?: string;
    relacao?: string;
    relatorio?: string;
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
        case "envelope":
          url = await relatorioEnvelopePagamentoService.exec({ mes, ano });
          setPdfUrls((prev) => ({ ...prev, envelope: url }));
          break;
        case "relacao":
          url = await relatorioRelacaoCalculoService.exec({ mes, ano });
          setPdfUrls((prev) => ({ ...prev, relacao: url }));
          break;
        case "relatorio":
          url = await relatorioLiquidoCalculoService.exec({ mes, ano });
          setPdfUrls((prev) => ({ ...prev, relatorio: url }));
          break;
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
      const [envelope, relacao, relatorio, dctfweb, recibo, guia] = await Promise.all([
        relatorioEnvelopePagamentoService.exec({ mes, ano }),
        relatorioRelacaoCalculoService.exec({ mes, ano }),
        relatorioLiquidoCalculoService.exec({ mes, ano }),
        relatorioDctfWebService.exec({ mes, ano }),
        relatorioReciboService.exec({ mes, ano }),
        relatorioGuiaService.exec({ mes, ano }),
      ]);

      setPdfUrls({
        envelope,
        relacao,
        relatorio,
        dctfweb,
        recibo,
        guia,
      });

      return { envelope, relacao, relatorio, dctfweb, recibo, guia };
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
