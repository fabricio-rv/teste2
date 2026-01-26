import { useState } from "react";
import { toast } from "sonner";
import type { FormDataPF, ViaCEPResponse } from "@/DTO/clientes/cadastro";
import { CadastrarPFService } from "@/services/api/clientes/CadastrpPFService";
import { httpClientInstance } from "@/services/httpClientInstance";
import { isValidCep, unmaskCep } from "@/utils/format/cep";

export function useCadastroClientePF() {
  const [formData, setFormData] = useState<FormDataPF>({
    cpf: "",
    nome: "",
    municipio: "",
    uf: "",
    email: "",
    telefone: "",
    logradouro: "",
    cep: "",
    numero: "",
    bairro: "",
    imagemBase64: "",
  });

  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const cadastrarPFService = new CadastrarPFService(httpClientInstance);

  const handleInputChange = (field: keyof FormDataPF, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCepChange = (value: string) => {
    const unmasked = unmaskCep(value);
    handleInputChange("cep", unmasked);
  };

  const buscarEnderecoPorCep = async () => {
    if (!isValidCep(formData.cep)) {
      toast.error("CEP inválido. Digite um CEP com 8 dígitos.");
      return;
    }

    setIsLoadingCep(true);

    try {
      const response = await fetch(`https://viacep.com.br/ws/${formData.cep}/json/`);

      if (!response.ok) {
        throw new Error("Erro na requisição do CEP");
      }

      const data: ViaCEPResponse = await response.json();

      if (data.erro) {
        toast.warning("CEP não encontrado. Preencha o endereço manualmente.");
        return;
      }

      setFormData((prev) => ({
        ...prev,
        logradouro: data.logradouro || "",
        bairro: data.bairro || "",
        municipio: data.localidade || "",
        uf: data.uf || "",
        complemento: data.complemento || "",
      }));

      toast.success("Endereço preenchido automaticamente!");
    } catch (error) {
      console.error("Erro ao buscar CEP:", error);
      toast.error("Erro ao buscar endereço. Preencha manualmente.");
    } finally {
      setIsLoadingCep(false);
    }
  };

  const formatDataForAPI = (data: FormDataPF) => {
    return {
      ...data,
      cpf: data.cpf.replace(/\D/g, ""),
      telefone: data.telefone.replace(/\D/g, ""),
      cep: data.cep.replace(/\D/g, ""),
    };
  };

  const handleSubmitPF = async (e: React.FormEvent, onSuccess?: () => void) => {
    e.preventDefault();

    if (!formData.cpf.trim()) {
      toast.error("CPF é obrigatório");
      return;
    }

    const cpfLimpo = formData.cpf.replace(/\D/g, "");
    if (cpfLimpo.length !== 11) {
      toast.error("CPF inválido. Deve conter 11 dígitos.");
      return;
    }

    setIsSubmitting(true);

    try {
      const dadosFormatados = formatDataForAPI(formData);
      const response = await cadastrarPFService.exec(dadosFormatados);
      if (response.success) {
        toast.success("Pessoa Física cadastrada com sucesso!");
      } else {
        toast.error("Erro Pessoa Física não cadastrada!");
      }

      if (onSuccess) {
        onSuccess();
      }

      return response;
    } catch (error) {
      console.error("Erro ao cadastrar cliente:", error);
      toast.error("Erro ao cadastrar cliente");
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formData,
    setFormData,
    isLoadingCep,
    isSubmitting,
    handleInputChange,
    handleCepChange,
    buscarEnderecoPorCep,
    handleSubmitPF,
  };
}
