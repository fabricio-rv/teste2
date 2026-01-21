import { useNavigate, useSearch } from "@tanstack/react-router";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowLeft,
  Building2,
  Calendar,
  DollarSign,
  Edit,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useCustomerDetailsPJModel } from "@/components/clientes/PJ/useCustomerDetailsPJModel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { maskCnpj } from "@/utils/format/cnpj";
import { formatPhone } from "@/utils/format/formatPhone";

interface SearchParams {
  id?: string;
}

interface FormData {
  email: string;
  telefone: string;
  nomeFantasia?: string;
  capitalSocial?: number;
  inscricaoEstadual?: string;
  inscricaoMunicipal?: string;
  rua?: string;
  numero?: string;
  bairro?: string;
  cep?: string;
  municipio?: string;
  uf?: string;
  empresaEmail?: string;
  empresaTelefone?: string;
}

export default function ClientePJDetailsPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/clientes/clientePJ" }) as SearchParams;
  const customerId = search.id ? parseInt(search.id, 10) : null;

  const {
    customer,
    isLoading,
    isUpdatingCustomer,
    hasError,
    isEditing,
    toggleEditMode,
    handleSaveChanges,
    refetch,
  } = useCustomerDetailsPJModel(customerId || 0);

  const [formData, setFormData] = useState<FormData>({
    email: "",
    telefone: "",
    nomeFantasia: "",
    capitalSocial: 0,
    inscricaoEstadual: "",
    inscricaoMunicipal: "",
    rua: "",
    numero: "",
    bairro: "",
    cep: "",
    municipio: "",
    uf: "",
    empresaEmail: "",
    empresaTelefone: "",
  });

  useEffect(() => {
    if (customer) {
      const empresa = customer.clienteJuridico?.empresa;
      setFormData({
        email: customer.email || "",
        telefone: customer.telefone || "",
        nomeFantasia: empresa?.nomeFantasia || "",
        capitalSocial: empresa?.capitalSocial || 0,
        //inscricaoEstadual: empresa?.inscricaoEstadual || "",
        inscricaoMunicipal: customer.clienteJuridico?.inscricaoMunicipal || "",
        rua: empresa?.rua || "",
        numero: empresa?.numero || "",
        bairro: empresa?.bairro || "",
        cep: empresa?.cep || "",
        municipio: empresa?.municipio || "",
        uf: empresa?.uf || "",
        empresaEmail: empresa?.email || "",
        empresaTelefone: empresa?.telefone || "",
      });
    }
  }, [customer]);

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd/MM/yyyy", { locale: ptBR });
    } catch {
      return "Data inválida";
    }
  };

  const formatCurrency = (value?: number) => {
    if (!value) return "Não informado";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const handleInputChange = (field: keyof FormData, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = () => {
    if (!customerId) return;

    const updateData = {
      id: customerId,
      email: formData.email,
      telefone: formData.telefone,
    };

    handleSaveChanges(updateData);
  };

  const handleCancel = () => {
    if (customer) {
      const empresa = customer.clienteJuridico?.empresa;
      setFormData({
        email: customer.email || "",
        telefone: customer.telefone || "",
        nomeFantasia: empresa?.nomeFantasia || "",
        capitalSocial: empresa?.capitalSocial || 0,
        //inscricaoEstadual: empresa?.inscricaoEstadual || "",
        inscricaoMunicipal: customer.clienteJuridico?.inscricaoMunicipal || "",
        rua: empresa?.rua || "",
        numero: empresa?.numero || "",
        bairro: empresa?.bairro || "",
        cep: empresa?.cep || "",
        municipio: empresa?.municipio || "",
        uf: empresa?.uf || "",
        empresaEmail: empresa?.email || "",
        empresaTelefone: empresa?.telefone || "",
      });
    }
    toggleEditMode();
  };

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
            <Building2 className="h-12 w-12 mx-auto text-destructive mb-4" />
            <p className="text-destructive font-medium mb-2">
              Cliente não localizado, tente novamente.
            </p>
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
            <Building2 className="h-12 w-12 mx-auto text-destructive mb-4" />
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

  const empresa = customer.clienteJuridico?.empresa;
  const dataFundacao = empresa?.fundacao ? formatDate(empresa.fundacao) : null;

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
            <Building2 className="h-16 w-16 text-primary" />
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold">{empresa?.razaoSocial}</h1>
                <p className="text-muted-foreground">Cliente Pessoa Jurídica</p>
              </div>
            </div>

            <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>Cadastrado em: {formatDate(customer.dataCadastro)}</span>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Informações da Empresa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">CNPJ</p>
                  <p className="text-lg font-mono">{maskCnpj(empresa?.cnpj || "")}</p>
                </div>
              </div>

              {customer.clienteJuridico?.inscricaoMunicipal ? (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Inscrição Municipal</p>
                  <p className="text-lg">{customer.clienteJuridico.inscricaoMunicipal}</p>
                </div>
              ) : null}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dataFundacao && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Data de Fundação</p>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <p className="text-lg">{dataFundacao}</p>
                    </div>
                  </div>
                )}

                {empresa?.capitalSocial ? (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Capital Social</p>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <p className="text-lg">{formatCurrency(empresa.capitalSocial)}</p>
                    </div>
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Contato
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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

              {empresa?.email && empresa.email !== customer.email && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">E-mail </p>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <p className="text-lg">{empresa.email}</p>
                  </div>
                </div>
              )}
              {empresa?.telefone && empresa.telefone !== customer.telefone && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Telefone</p>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <p className="text-lg">{formatPhone(empresa.telefone)}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Endereço
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {empresa?.cep && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">CEP</p>
                    <p className="text-lg">{empresa.cep}</p>
                  </div>
                )}
                {(empresa?.rua || empresa?.numero) && (
                  <div className="md:col-span-2">
                    <p className="text-sm font-medium text-muted-foreground">Logradouro</p>
                    <p className="text-lg">
                      {empresa.rua || "Não informado"}
                      {empresa.numero && `, ${empresa.numero}`}
                    </p>
                  </div>
                )}
                {empresa?.bairro && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Bairro</p>
                    <p className="text-lg">{empresa.bairro || "Não informado"}</p>
                  </div>
                )}
                {empresa?.municipio && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Cidade</p>
                    <p className="text-lg">{empresa.municipio || "Não informado"}</p>
                  </div>
                )}
                {empresa?.uf && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">UF</p>
                    <p className="text-lg">{empresa.uf || "Não informado"}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {isEditing && (
          <div className="flex justify-end gap-4 pt-6 border-t">
            <Button variant="outline" onClick={handleCancel} disabled={isUpdatingCustomer}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={isUpdatingCustomer} className="gap-2">
              {isUpdatingCustomer ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Salvar Alterações
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
