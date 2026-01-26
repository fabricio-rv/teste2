import { useNavigate, useSearch } from "@tanstack/react-router";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Edit,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  User,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useCustomerDetailsPFModel } from "@/components/clientes/PF/useCustomerDetailsPFModel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { maskCpf } from "@/utils/format/cpf";
import { formatPhone } from "@/utils/format/formatPhone";

interface SearchParams {
  id?: string;
}

interface FormData {
  email: string;
  telefone: string;
}

export default function ClientePFDetailsPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/clientes/clientePF" }) as SearchParams;
  const customerId = search.id ? parseInt(search.id, 10) : null;

  const {
    customer,
    isLoading,
    hasError,
    refetch,
    isEditing,
    toggleEditMode,
    handleSaveChanges,
    isUpdatingCustomer,
  } = useCustomerDetailsPFModel(customerId || 0);

  const [formData, setFormData] = useState<FormData>({
    email: "",
    telefone: "",
  });

  useEffect(() => {
    if (customer) {
      setFormData({
        email: customer.email || "",
        telefone: customer.telefone || "",
      });
    }
  }, [customer]);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = () => {
    if (!customerId) return;
    handleSaveChanges(formData);
  };

  const handleCancel = () => {
    if (customer) {
      setFormData({
        email: customer.email || "",
        telefone: customer.telefone || "",
      });
    }
    toggleEditMode();
  };
  console.log(customer);

  if (!customerId) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Button
            variant="ghost"
            onClick={() => navigate({ to: "/clientes/todosClientes" })}
            className="gap-2 mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>

          <div className="text-center py-12 border rounded-lg">
            <User className="h-12 w-12 mx-auto text-destructive mb-4" />
            <p className="text-destructive font-medium mb-2">ID do cliente não fornecido</p>
            <Button variant="outline" onClick={() => navigate({ to: "/clientes/todosClientes" })}>
              Voltar para lista
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 space-y-8">
          <Button
            variant="ghost"
            onClick={() => navigate({ to: "/clientes/todosClientes" })}
            className="gap-2 mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
          <div className="text-center py-12">
            <Loader2 className="h-12 w-12 mx-auto animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Carregando dados do cliente...</p>
          </div>
        </div>
      </div>
    );
  }

  if (hasError || !customer) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 space-y-8">
          <Button
            variant="ghost"
            onClick={() => navigate({ to: "/clientes/todosClientes" })}
            className="gap-2 mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para lista
          </Button>

          <div className="text-center py-12 border rounded-lg">
            <User className="h-12 w-12 mx-auto text-destructive mb-4" />
            <p className="text-destructive font-medium mb-2">Erro ao carregar dados do cliente</p>
            <Button variant="outline" onClick={() => refetch()} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Tentar novamente
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate({ to: "/clientes/todosClientes" })}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para lista
          </Button>

          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  className="gap-2"
                  disabled={isUpdatingCustomer}
                >
                  <X className="h-4 w-4" />
                  Cancelar
                </Button>
                <Button onClick={handleSubmit} className="gap-2" disabled={isUpdatingCustomer}>
                  {isUpdatingCustomer ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Salvar Alterações
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={toggleEditMode} className="gap-2">
                <Edit className="h-4 w-4" />
                Editar Cliente
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-start gap-6">
          <div className="p-4 rounded-full bg-primary/10">
            <User className="h-16 w-16 text-primary" />
          </div>

          <div className="flex-1">
            <h1 className="text-3xl font-bold">{customer.clienteFisico?.nome}</h1>
            <p className="text-muted-foreground">Cliente Pessoa Física</p>

            <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>Cadastrado em: {format(new Date(customer.dataCadastro), "dd/MM/yyyy")}</span>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informações Pessoais
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">CPF</p>
                <p className="text-lg">{maskCpf(customer.clienteFisico.cpf)}</p>
              </div>

              <div>
                <Label htmlFor="email">E-mail</Label>
                {isEditing ? (
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <div className="flex items-center gap-2 mt-1">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <p className="text-lg">{customer.email || "Não informado"}</p>
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="telefone">Telefone</Label>
                {isEditing ? (
                  <Input
                    id="telefone"
                    value={formData.telefone}
                    onChange={(e) => handleInputChange("telefone", e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <div className="flex items-center gap-2 mt-1">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <p className="text-lg">{formatPhone(customer.telefone) || "Não informado"}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {customer.clienteFisico.cep && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Endereço
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">CEP</p>
                  <p className="text-lg">{customer.clienteFisico.cep}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Logradouro</p>
                  <p className="text-lg">{customer.clienteFisico.logradouro}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Número</p>
                  <p className="text-lg">{customer.clienteFisico.numero}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Bairro</p>
                  <p className="text-lg">{customer.clienteFisico.bairro}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Município</p>
                  <p className="text-lg">{customer.clienteFisico.municipio}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">UF</p>
                  <p className="text-lg">{customer.clienteFisico.uf}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
