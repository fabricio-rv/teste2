import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { queryClient } from "@/lib/react-query";
import { UpdateCustomerStatusService } from "@/services/api/clientes/ativar-inativar.service";
import {
  type ClientePFDetails,
  CustomerDetailsPFService,
} from "@/services/api/clientes/CustomerDetailsPFService";
import { UpdateCustomerPFService } from "@/services/api/clientes/UpdateCustomerPFService";
import { httpClientInstance } from "@/services/httpClientInstance";

export function useCustomerDetailsPFModel(customerId: number) {
  const [isEditing, setIsEditing] = useState(false);

  const customerDetailsService = new CustomerDetailsPFService(httpClientInstance);
  const updateStatusService = new UpdateCustomerStatusService(httpClientInstance);
  const updateCustomerPFService = new UpdateCustomerPFService(httpClientInstance);

  const {
    data: customer,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["customer-details-pf", customerId],
    queryFn: () => customerDetailsService.exec(customerId),
    retry: 1,
  });

  const updateCustomerMutation = useMutation({
    mutationFn: async (formData: { id: number; email: string; telefone: string }) => {
      return await updateCustomerPFService.exec(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-details-pf", customerId] });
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
      await updateStatusService.exec(customerId, novoStatus);
      return novoStatus;
    },
    onSuccess: (novoStatus) => {
      queryClient.setQueryData(["customer-details-pf", customerId], (oldData: ClientePFDetails) => {
        if (!oldData) return oldData;
        return { ...oldData, status: novoStatus };
      });

      queryClient.invalidateQueries({ queryKey: ["list-customers"] });
      toast.success(`Cliente ${novoStatus ? "ativado" : "desativado"} com sucesso!`);
    },
    onError: (error) => {
      console.error("Erro ao atualizar status:", error);
      toast.error("Erro ao atualizar status do cliente");
    },
  });

  const handleUpdateStatus = async () => {
    if (!customer) return;

    const novoStatus = !customer.status;
    const confirmMessage = novoStatus
      ? "Tem certeza que deseja ATIVAR este cliente?"
      : "Tem certeza que deseja DESATIVAR este cliente?";

    if (!window.confirm(confirmMessage)) {
      return;
    }

    updateStatusMutation.mutate(novoStatus);
  };

  const toggleEditMode = () => {
    setIsEditing(!isEditing);
  };

  const handleSaveChanges = (formData: { email: string; telefone: string }) => {
    updateCustomerMutation.mutate({
      id: customerId,
      ...formData,
    });
  };

  return {
    customer,
    isLoading,
    isUpdatingStatus: updateStatusMutation.isPending,
    isUpdatingCustomer: updateCustomerMutation.isPending,
    hasError: !!error,
    isEditing,
    toggleEditMode,
    handleSaveChanges,
    handleUpdateStatus,
    refetch,
  };
}
