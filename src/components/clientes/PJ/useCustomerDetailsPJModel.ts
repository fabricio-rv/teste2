import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { queryClient } from "@/lib/react-query";
import { UpdateCustomerStatusService } from "@/services/api/clientes/ativar-inativar.service";
import { CustomerDetailsPJService } from "@/services/api/clientes/CustomerDetailsPJService";
import {
  type UpdateCustomerPJRequestBody,
  UpdateCustomerPJService,
} from "@/services/api/clientes/UpdateCustomerPJService";
import { httpClientInstance } from "@/services/httpClientInstance";

export function useCustomerDetailsPJModel(customerId: number) {
  const isValidId = customerId > 0;
  const [isEditing, setIsEditing] = useState(false);

  const customerDetailsService = new CustomerDetailsPJService(httpClientInstance);
  const updateStatusService = new UpdateCustomerStatusService(httpClientInstance);
  const updateCustomerPJService = new UpdateCustomerPJService(httpClientInstance);

  const {
    data: customer,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["customer-details-pj", customerId],
    queryFn: () => {
      if (!isValidId) return null;
      return customerDetailsService.exec(customerId);
    },
    enabled: isValidId,
    retry: 1,
  });

  const updateCustomerMutation = useMutation({
    mutationFn: async (formData: UpdateCustomerPJRequestBody) => {
      if (!isValidId) throw new Error("ID inválido");
      return await updateCustomerPJService.exec(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-details-pj", customerId] });
      toast.success("Cliente atualizado com sucesso!");
      setIsEditing(false);
    },
    onError: (error) => {
      console.error("Erro ao atualizar cliente:", error);
      toast.error("Erro ao atualizar cliente");
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (novoStatus: boolean) => {
      if (!isValidId) throw new Error("ID inválido");
      await updateStatusService.exec(customerId, novoStatus);
      return novoStatus;
    },
    onSuccess: (novoStatus) => {
      queryClient.setQueryData(
        ["customer-details-pj", customerId],
        (oldData: UpdateCustomerPJRequestBody) => {
          if (!oldData) return oldData;
          return { ...oldData, status: novoStatus };
        },
      );

      queryClient.invalidateQueries({ queryKey: ["list-customers"] });
      toast.success(`Cliente ${novoStatus ? "ativado" : "desativado"} com sucesso!`);
    },
    onError: (error) => {
      console.error("Erro ao atualizar status:", error);
      toast.error("Erro ao atualizar status do cliente");
    },
  });

  const handleUpdateStatus = async () => {
    if (!customer || !isValidId) return;

    const novoStatus = !customer.status;
    const confirmMessage = novoStatus
      ? "Tem certeza que deseja ATIVAR este cliente?"
      : "Tem certeza que deseja DESATIVAR este cliente?";

    if (!window.confirm(confirmMessage)) {
      return;
    }

    updateStatusMutation.mutate(novoStatus);
  };

  // Adicione esta função
  const toggleEditMode = () => {
    setIsEditing(!isEditing);
  };

  const handleSaveChanges = (formData: UpdateCustomerPJRequestBody) => {
    updateCustomerMutation.mutate(formData);
  };

  return {
    customer: isValidId ? customer : null,
    isLoading: isValidId ? isLoading : false,
    isUpdatingStatus: updateStatusMutation.isPending,
    isUpdatingCustomer: updateCustomerMutation.isPending, // Adicione este
    hasError: !!error,
    isEditing, // Adicione este
    toggleEditMode, // Adicione este
    handleSaveChanges, // Adicione este
    handleUpdateStatus,
    refetch,
  };
}
