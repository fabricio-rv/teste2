import { addDays, format } from "date-fns";
import { CreditCard, FileText, Mail, MessageCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { SearchCompanyService } from "@/components/consulta-nf-boleto/searchCompany.service";
import { Button } from "@/components/ui/button";
import type { CompanyFoundDTO } from "@/DTO/company";
import type { DetailsNFDTO } from "@/DTO/nota-fiscal/lista-nf";
import { DetailsNFService } from "@/services/api/nota-fiscal/detailsNF.service";
import { SendNFByWhatsAppService } from "@/services/api/nota-fiscal/link-nf.service";
import { httpClientInstance } from "@/services/httpClientInstance";

interface ShareButtonsProps {
  notaId: number;
  boletoUrl?: string;
}

export function ShareButtons({ notaId, boletoUrl }: ShareButtonsProps) {
  const [loading, setLoading] = useState<
    "whatsapp-nf" | "email-nf" | "whatsapp-boleto" | "email-boleto" | null
  >(null);

  const detailsNFService = new DetailsNFService(httpClientInstance);
  const searchCompanyService = new SearchCompanyService(httpClientInstance);
  const sendNFByWhatsAppService = new SendNFByWhatsAppService(httpClientInstance);

  const fetchRequisicao = async (notaId: number) => {
    try {
      const notaDetails = await detailsNFService.exec(notaId);
      const companyData = await searchCompanyService.exec(notaDetails.cnpjPrestador);
      return { notaDetails, data: companyData };
    } catch (error) {
      console.error("Erro ao buscar detalhes:", error);
      throw error;
    }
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

  const formatToBRL = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const handleWhatsAppNF = async () => {
    setLoading("whatsapp-nf");
    try {
      const { notaDetails, data: companyData } = await fetchRequisicao(notaId);
      const detalhesNF = notaDetails as DetailsNFDTO;
      const detalhesEmpresa = companyData as CompanyFoundDTO;

      const dataFormatada = formatDate(String(detalhesNF?.dataEmissao)).dateFormat;
      const valorServico = formatToBRL(detalhesNF?.valorServico || 0);

      const response = await sendNFByWhatsAppService.exec(notaId);

      let mensagemParaCliente = `🏢 ${detalhesEmpresa?.razaoSocial || "Empresa"} - Prestação de Serviços\n`;
      mensagemParaCliente += `Olá ${detalhesNF?.razaoSocialTomador}!👋 \n\n`;
      mensagemParaCliente += `🏢 Segue a Nota Fiscal referente à prestação de serviços ${detalhesNF?.discriminacao}, conforme Nota Fiscal nº ${detalhesNF?.numero}, emitida em ${dataFormatada}, no valor de ${valorServico}. \n`;
      mensagemParaCliente += `📄 Nota fiscal disponível aqui: ${response}\n\n`;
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
      setLoading(null);
    }
  };

  const handleEmailNF = async () => {
    setLoading("email-nf");
    try {
      const { notaDetails, data: companyData } = await fetchRequisicao(notaId);
      const detalhesNF = notaDetails as DetailsNFDTO;
      const detalhesEmpresa = companyData as CompanyFoundDTO;

      const dataFormatada = formatDate(String(detalhesNF?.dataEmissao)).dateFormat;
      const valorServico = formatToBRL(detalhesNF?.valorServico || 0);

      const response = await sendNFByWhatsAppService.exec(notaId);

      let mensagemParaCliente = `🏢 ${detalhesEmpresa?.razaoSocial || "Empresa"} - Prestação de Serviços\n`;
      mensagemParaCliente += `Olá ${detalhesNF?.razaoSocialTomador}!👋 \n\n`;
      mensagemParaCliente += `🏢 Segue a Nota fiscal referente à prestação de serviços ${detalhesNF?.discriminacao}, conforme Nota Fiscal nº ${detalhesNF?.numero}, emitida em ${dataFormatada}, no valor de ${valorServico}. \n`;
      mensagemParaCliente += `📄 Nota fiscal disponível aqui: ${response}\n\n`;
      mensagemParaCliente +=
        "Em caso de dúvidas sobre o serviço prestado, entre em contato conosco antes do vencimento com o prestador de serviços.\n\n";
      mensagemParaCliente += `Atenciosamente,\n`;
      mensagemParaCliente += `Equipe ${detalhesEmpresa?.razaoSocial || "Empresa"}!\n\n`;
      mensagemParaCliente += "🔹 Powered by LYBBER Contabilidade Digital\n";
      mensagemParaCliente +=
        "Essa experiência foi gerada pela LYBBER – Contabilidade Digital, uma plataforma inteligente que automatiza emissão de notas, geração de boletos e gestão contábil para empresas que buscam agilidade e tecnologia.\n\n";
      mensagemParaCliente += "www.lybber.com.br";

      const subject = `Nota Fiscal ${detalhesNF?.numero} - ${detalhesEmpresa?.razaoSocial || "Empresa"}`;
      const body = mensagemParaCliente;

      await new Promise((resolve) => setTimeout(resolve, 800));

      const gmailLink =
        `https://mail.google.com/mail/?view=cm&fs=1` +
        `&su=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

      window.open(gmailLink, "_blank");
      toast.success("E-mail preparado com sucesso!");
    } catch (error) {
      console.error("Falha ao compartilhar via E-mail:", error);

      if (error instanceof Error) {
        toast.error(`Erro: ${error.message}`);
      } else {
        toast.error("Não foi possível preparar o e-mail.");
      }
    } finally {
      setLoading(null);
    }
  };

  const handleSendBoletoWhatsApp = async () => {
    setLoading("whatsapp-boleto");
    try {
      const { notaDetails, data: companyData } = await fetchRequisicao(notaId);
      const detalhesNF = notaDetails as DetailsNFDTO;
      const detalhesEmpresa = companyData as CompanyFoundDTO;

      const dataVencimento = addDays(new Date(detalhesNF?.dataEmissao ?? Date.now()), 3);
      const dataFormatada = formatDate(String(detalhesNF?.dataEmissao)).dateFormat;
      const dataVencimentoFormatada = formatDate(dataVencimento.toISOString()).dateFormat;
      const valorServico = formatToBRL(detalhesNF?.valorServico || 0);

      let mensagemParaCliente = `🏢 ${detalhesEmpresa?.razaoSocial || "Empresa"} - Prestação de Serviços\n`;
      mensagemParaCliente += `Olá ${detalhesNF?.razaoSocialTomador}!👋 \n\n`;
      mensagemParaCliente += `🏢 Segue o boleto referente à prestação de serviços ${detalhesNF?.discriminacao}, conforme Nota Fiscal nº ${detalhesNF?.numero}, emitida em ${dataFormatada} com vencimento em ${dataVencimentoFormatada}, no valor de ${valorServico}. \n`;
      mensagemParaCliente += `💰 Boleto para pagamento: ${boletoUrl}\n\n`;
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
      setLoading(null);
    }
  };

  const handleSendBoletoEmail = async () => {
    setLoading("email-boleto");
    try {
      const { notaDetails, data: companyData } = await fetchRequisicao(notaId);
      const detalhesNF = notaDetails as DetailsNFDTO;
      const detalhesEmpresa = companyData as CompanyFoundDTO;

      const dataVencimento = addDays(new Date(detalhesNF?.dataEmissao ?? Date.now()), 3);
      const dataFormatada = formatDate(String(detalhesNF?.dataEmissao)).dateFormat;
      const dataVencimentoFormatada = formatDate(dataVencimento.toISOString()).dateFormat;
      const valorServico = formatToBRL(detalhesNF?.valorServico || 0);

      let mensagemParaCliente = `🏢 ${detalhesEmpresa?.razaoSocial || "Empresa"} - Prestação de Serviços\n`;
      mensagemParaCliente += `Olá ${detalhesNF?.razaoSocialTomador}!👋 \n\n`;
      mensagemParaCliente += `🏢 Segue o boleto referente à prestação de serviços ${detalhesNF?.discriminacao}, conforme Nota Fiscal nº ${detalhesNF?.numero}, emitida em ${dataFormatada} com vencimento em ${dataVencimentoFormatada}, no valor de ${valorServico}. \n`;
      mensagemParaCliente += `💰 Boleto para pagamento: ${boletoUrl}\n\n`;
      mensagemParaCliente +=
        "Em caso de dúvidas sobre o serviço prestado, entre em contato conosco antes do vencimento com o prestador de serviços.\n\n";
      mensagemParaCliente += `Atenciosamente,\n`;
      mensagemParaCliente += `Equipe ${detalhesEmpresa?.razaoSocial || "Empresa"}!\n\n`;
      mensagemParaCliente += "🔹 Powered by LYBBER Contabilidade Digital\n";
      mensagemParaCliente +=
        "Essa experiência foi gerada pela LYBBER – Contabilidade Digital, uma plataforma inteligente que automatiza emissão de notas, geração de boletos e gestão contábil para empresas que buscam agilidade e tecnologia.\n\n";
      mensagemParaCliente += "www.lybber.com.br";

      const subject = `Boleto - Nota Fiscal ${detalhesNF?.numero} - ${detalhesEmpresa?.razaoSocial || "Empresa"}`;
      const body = mensagemParaCliente;

      await new Promise((resolve) => setTimeout(resolve, 800));

      const gmailLink =
        `https://mail.google.com/mail/?view=cm&fs=1` +
        `&su=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

      window.open(gmailLink, "_blank");
      toast.success("E-mail do boleto preparado com sucesso!");
    } catch (error) {
      console.error("Falha ao compartilhar via E-mail:", error);
      toast.error("Não foi possível preparar o e-mail.");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="w-full">
      {/* Container principal lado a lado */}
      <div className="flex flex-col md:flex-row gap-6">
        {/* Coluna da Nota Fiscal */}
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <FileText className="h-4 w-4" />
            Compartilhar Nota Fiscal
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleWhatsAppNF}
              disabled={loading !== null}
              variant="outline"
              size="sm"
              className="gap-2 bg-green-50 text-green-700 border-green-200 hover:bg-green-100 hover:text-green-800"
            >
              {loading === "whatsapp-nf" ? (
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-green-500 border-t-transparent" />
              ) : (
                <MessageCircle className="h-3 w-3" />
              )}
              {loading === "whatsapp-nf" ? "Enviando..." : "WhatsApp"}
            </Button>

            <Button
              onClick={handleEmailNF}
              disabled={loading !== null}
              variant="outline"
              size="sm"
              className="gap-2 bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 hover:text-blue-800"
            >
              {loading === "email-nf" ? (
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
              ) : (
                <Mail className="h-3 w-3" />
              )}
              {loading === "email-nf" ? "Preparando..." : "E-mail"}
            </Button>
          </div>
        </div>

        {/* Coluna do Boleto (só aparece se tiver boleto) */}
        {boletoUrl && (
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <CreditCard className="h-4 w-4" />
              Compartilhar Boleto
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={handleSendBoletoWhatsApp}
                disabled={loading !== null}
                variant="outline"
                size="sm"
                className="gap-2 bg-green-50 text-green-700 border-green-200 hover:bg-green-100 hover:text-green-800"
              >
                {loading === "whatsapp-boleto" ? (
                  <div className="h-3 w-3 animate-spin rounded-full border-2 border-green-500 border-t-transparent" />
                ) : (
                  <MessageCircle className="h-3 w-3" />
                )}
                {loading === "whatsapp-boleto" ? "Enviando..." : "WhatsApp"}
              </Button>

              <Button
                onClick={handleSendBoletoEmail}
                disabled={loading !== null}
                variant="outline"
                size="sm"
                className="gap-2 bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 hover:text-blue-800"
              >
                {loading === "email-boleto" ? (
                  <div className="h-3 w-3 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                ) : (
                  <Mail className="h-3 w-3" />
                )}
                {loading === "email-boleto" ? "Preparando..." : "E-mail"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
