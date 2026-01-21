import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ListCustomersService } from "@/services/api/clientes/ListaClientesService";
import { httpClientInstance } from "@/services/httpClientInstance";

export function useListCustomersModel() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const listCustomersService = new ListCustomersService(httpClientInstance);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  const { data, error, isFetching, status, refetch } = useQuery({
    queryKey: ["list-customers", debouncedSearch],
    queryFn: async () => {
      try {
        const response = await listCustomersService.exec({
          page: 1,
          limit: 100000,
          search: debouncedSearch,
        });
        return response;
      } catch (error) {
        console.error("Erro ao buscar clientes:", error);
        toast.error("Não foi possível carregar os clientes");
        throw error;
      }
    },
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const { totalAtivo, totalInativo } = useMemo(() => {
    if (!data) {
      return { totalAtivo: 0, totalInativo: 0 };
    }

    return {
      totalAtivo: data.data.totalClientesAtivos || 0,
      totalInativo: data.data.total - data.data.totalClientesAtivos,
    };
  }, [data]);

  const customers = useMemo(() => {
    if (!data?.data.clientes) return [];
    return data.data.clientes;
  }, [data]);

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
  }, []);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    search,
    debouncedSearch,
    customers: customers || [],
    totalAtivo,
    totalInativo,
    totalClientes: data?.data.total || 0,
    isLoading: status === "pending",
    isFetching,
    hasError: !!error,
    handleSearchChange,
    handleRefresh,
    refetch,
  };
}
