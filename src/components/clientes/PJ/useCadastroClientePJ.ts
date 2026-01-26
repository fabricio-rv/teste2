import { useState } from "react";
import { toast } from "sonner";
import type { FormDataPJ } from "@/DTO/clientes/cadastro";
import { CadastrarPJService } from "@/services/api/clientes/CadastrpPJService";
import { httpClientInstance } from "@/services/httpClientInstance";

export function useCadastroClientePJ() {
  const [formData, setFormData] = useState<FormDataPJ>({
    cnpjEmpresa: "",
    email: "",
    telefone: "",
    inscricaoMunicipal: "",
    imagemBase64: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const cadastrarPJService = new CadastrarPJService(httpClientInstance);

  const handleInputChange = (field: keyof FormDataPJ, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validatePJ = (): boolean => {
    const cnpjLimpo = formData.cnpjEmpresa.replace(/\D/g, "");

    if (cnpjLimpo.length !== 14) {
      toast.error("CNPJ inválido. Deve conter 14 dígitos.");
      return false;
    }

    if (!formData.email.trim()) {
      toast.error("E-mail é obrigatório");
      return false;
    }

    if (!formData.telefone.trim()) {
      toast.error("Telefone é obrigatório");
      return false;
    }

    if (!formData.inscricaoMunicipal.trim()) {
      toast.error("Inscrição Municipal é obrigatória");
      return false;
    }

    return true;
  };

  const handleSubmitPJ = async (e: React.FormEvent, onSuccess?: () => void) => {
    e.preventDefault();

    if (!validatePJ()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const dadosParaEnvio = {
        ...formData,
        cnpjEmpresa: formData.cnpjEmpresa.replace(/\D/g, ""),
        telefone: formData.telefone.replace(/\D/g, ""),
      };

      const response = await cadastrarPJService.exec(dadosParaEnvio);

      toast.success("Pessoa Jurídica cadastrada com sucesso!");

      if (onSuccess) {
        onSuccess();
      }

      return response;
    } catch (error: unknown) {
      console.error("Erro ao cadastrar PJ:", error);

      if (error instanceof Error) {
        if (error.message) {
          toast.error(error.message);
        } else {
          toast.error("Erro ao cadastrar Pessoa Jurídica");
        }
      }

      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      cnpjEmpresa: "",
      email: "",
      telefone: "",
      inscricaoMunicipal: "",
      imagemBase64: "",
    });
  };

  return {
    formData,
    setFormData,
    isSubmitting,
    handleInputChange,
    validatePJ,
    handleSubmitPJ,
    resetForm,
  };
}
