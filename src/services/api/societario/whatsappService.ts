interface WhatsAppConfig {
  phoneNumber: string;
  defaultMessage?: string;
}

const showToast = (type: "success" | "error" | "info", message: string) => {
  // console.log(`${type.toUpperCase()}: ${message}`);

  if (type === "error") {
    alert(`Erro: ${message}`);
  }
};

class WhatsAppService {
  async sendMessage(config: WhatsAppConfig, customMessage?: string) {
    try {
      const { phoneNumber, defaultMessage } = config;
      const message = customMessage || defaultMessage || "Olá, gostaria de mais informações";

      if (!phoneNumber) {
        showToast("error", "Número de telefone não configurado.");
        return;
      }

      const formattedPhone = phoneNumber.replace(/\D/g, "");

      if (formattedPhone.length < 10) {
        showToast("error", "Número de telefone inválido.");
        return;
      }

      const encodedMessage = encodeURIComponent(message);
      const url = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;

      if (typeof window === "undefined") {
        showToast("error", "Funcionalidade disponível apenas no navegador.");
        return;
      }

      const newWindow = window.open(url, "_blank", "noopener,noreferrer");

      if (!newWindow) {
        showToast("info", "O navegador bloqueou a janela. Clique aqui para abrir manualmente:");

        const link = document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.click();
      }

      showToast("success", "Abrindo WhatsApp...");
    } catch (error) {
      console.error("Erro ao abrir WhatsApp:", error);
      showToast("error", "Não foi possível abrir o WhatsApp.");
    }
  }

  isWhatsAppAvailable(): boolean {
    return typeof window !== "undefined";
  }

  async sendMessageDirect(config: WhatsAppConfig, customMessage?: string): Promise<void> {
    try {
      const { phoneNumber, defaultMessage } = config;
      const message = customMessage || defaultMessage || "";

      if (!phoneNumber) {
        throw new Error("Número de telefone não configurado.");
      }

      const formattedPhone = phoneNumber.replace(/\D/g, "");
      const encodedMessage = encodeURIComponent(message);
      const url = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;

      window.location.href = url;
    } catch (error) {
      console.error("Erro no WhatsApp direto:", error);
      throw error;
    }
  }
}

export const whatsappService = new WhatsAppService();
