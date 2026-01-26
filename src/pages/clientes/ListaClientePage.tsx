import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Plus, RefreshCw, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import HeaderListarClientes from "@/components/clientes/HeaderListarClientes";
import ItemCliente from "@/components/clientes/ItemCliente";
import { useListCustomersModel } from "@/components/clientes/useListCustomersModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Cliente } from "@/DTO/clientes/lista";
import { UpdateCustomerStatusService } from "@/services/api/clientes/ativar-inativar.service";
import { httpClientInstance } from "@/services/httpClientInstance";

export default function ListaClientesPage() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isUpdating, setIsUpdating] = useState<number | null>(null);
  const updateCustomerStatusService = new UpdateCustomerStatusService(httpClientInstance);

  const {
    customers,
    totalAtivo,
    totalInativo,
    handleSearchChange,
    handleRefresh,
    isLoading,
    hasError,
    search,
    refetch,
  } = useListCustomersModel();

  const filteredCustomers = useMemo(() => {
    if (statusFilter === "all") return customers;
    const isActive = statusFilter === "active";
    return customers.filter((customer) => customer.status === isActive);
  }, [customers, statusFilter]);

  const handleUpdateStatus = async (id: number, currentStatus: boolean) => {
    const novoStatus = !currentStatus;

    setIsUpdating(id);

    try {
      await updateCustomerStatusService.exec(id, novoStatus);
      toast.success(`Cliente ${novoStatus ? "ativado" : "desativado"} com sucesso!`);

      await refetch();
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      toast.error("Erro ao atualizar status do cliente");
    } finally {
      setIsUpdating(null);
    }
  };

  const handleViewCustomer = (customer: Cliente) => {
    if (customer.tipoCliente === 1) {
      navigate({
        to: "/clientes/clientePF",
        search: { id: customer.id },
      });
    } else {
      navigate({
        to: "/clientes/clientePJ",
        search: { id: customer.id },
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate({ to: "/dashboard" })} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Voltar para o dashboard
          </Button>
        </div>

        <header className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-primary/10">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Clientes</h1>
                <p className="text-muted-foreground">Gerencie e visualize todos os clientes</p>
              </div>
            </div>

            <Button onClick={() => navigate({ to: "/clientes/cadastroPFPJ" })} className="gap-2">
              <Plus className="h-4 w-4" />
              Cadastrar Cliente
            </Button>
          </div>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Input
                    placeholder="Buscar por nome, CPF ou CNPJ"
                    value={search}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="pl-10"
                    disabled={isLoading}
                  />
                  <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div>

            <HeaderListarClientes TotalAtivo={totalAtivo} TotalInativo={totalInativo} />
          </div>
        </header>

        <div className="space-y-3">
          {isLoading ? (
            <div className="text-center py-12">
              <Loader2 className="h-12 w-12 mx-auto animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">Carregando clientes...</p>
            </div>
          ) : hasError ? (
            <div className="text-center py-12 border rounded-lg">
              <Users className="h-12 w-12 mx-auto text-destructive mb-4" />
              <p className="text-destructive font-medium mb-2">Erro ao carregar clientes</p>
              <Button variant="outline" onClick={() => handleRefresh()} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Tentar novamente
              </Button>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="text-center py-12 border rounded-lg">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {customers.length === 0
                  ? "Nenhum cliente cadastrado"
                  : "Nenhum cliente encontrado com os filtros atuais"}
              </p>
              {statusFilter !== "all" && (
                <Button variant="ghost" onClick={() => setStatusFilter("all")} className="mt-2">
                  Mostrar todos os clientes
                </Button>
              )}
            </div>
          ) : (
            filteredCustomers.map((customer) => (
              <ItemCliente
                key={customer.id}
                id={customer.id}
                name={
                  customer.clienteFisico?.nome ||
                  customer.clienteJuridico?.empresa?.razaoSocial ||
                  "Nome não disponível"
                }
                status={customer.status}
                dataDeCriacao={customer.dataCadastro}
                cpfCnpj={customer.clienteFisico?.cpf ?? customer.clienteJuridico?.empresa?.cnpj}
                tipoCliente={customer.tipoCliente}
                handlePress={() => handleViewCustomer(customer)}
                updateStatusDisabled={isUpdating === customer.id}
                handleUpdateStatus={() => handleUpdateStatus(customer.id, customer.status)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
