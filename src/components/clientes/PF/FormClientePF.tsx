import { Loader2, MapPin, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { estadosDoBrasil } from "@/utils/consts";
import { maskCep } from "@/utils/format/cep";
import { maskCpf } from "@/utils/format/cpf";
import { formatPhone } from "@/utils/format/formatPhone";
import { maskPhoneBR } from "@/utils/format/phoneBR";

interface FormDataPF {
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
  cep: string;
  logradouro: string;
  numero: string;
  bairro: string;
  municipio: string;
  uf: string;
}

interface FormClientePFProps {
  formData: FormDataPF;
  isLoading: boolean;
  isLoadingCep: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onInputChange: (field: keyof FormDataPF, value: string) => void;
  onCepChange: (value: string) => void;
  onBuscarCep: () => void;
  onCancel: () => void;
}

export function FormClientePF({
  formData,
  isLoading,
  isLoadingCep,
  onSubmit,
  onInputChange,
  onCepChange,
  onBuscarCep,
  onCancel,
}: FormClientePFProps) {
  const handleCpfChange = (value: string) => {
    const unmasked = maskCpf(value);
    onInputChange("cpf", unmasked);
  };

  const handleTelefoneChange = (value: string) => {
    const unmasked = maskPhoneBR(value);
    onInputChange("telefone", unmasked);
  };

  return (
    <form onSubmit={onSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Dados Pessoais
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nome">
                Nome Completo <span className="text-destructive">*</span>
              </Label>
              <Input
                id="nome"
                value={formData.nome}
                onChange={(e) => onInputChange("nome", e.target.value)}
                placeholder="Digite o nome completo"
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cpf">
                CPF <span className="text-destructive">*</span>
              </Label>
              <Input
                id="cpf"
                value={maskCpf(formData.cpf)}
                onChange={(e) => handleCpfChange(e.target.value)}
                placeholder="000.000.000-00"
                maxLength={14}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                E-mail <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => onInputChange("email", e.target.value)}
                placeholder="cliente@exemplo.com"
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone">
                Telefone <span className="text-destructive">*</span>
              </Label>
              <Input
                id="telefone"
                value={formatPhone(formData.telefone)}
                onChange={(e) => handleTelefoneChange(e.target.value)}
                placeholder="(11) 99999-9999"
                required
                disabled={isLoading}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Endereço
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cep-pf">
                CEP <span className="text-destructive">*</span>{" "}
              </Label>
              <div className="flex gap-2">
                <Input
                  id="cep-pf"
                  value={maskCep(formData.cep)}
                  onChange={(e) => onCepChange(e.target.value)}
                  placeholder="00000-000"
                  maxLength={9}
                  disabled={isLoading || isLoadingCep}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={onBuscarCep}
                  disabled={!formData.cep || formData.cep.length !== 8 || isLoading || isLoadingCep}
                  className="whitespace-nowrap"
                >
                  {isLoadingCep ? <Loader2 className="h-4 w-4 animate-spin" /> : "Buscar CEP"}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="logradouro-pf">
                Logradouro <span className="text-destructive">*</span>{" "}
              </Label>
              <Input
                id="logradouro-pf"
                value={formData.logradouro}
                onChange={(e) => onInputChange("logradouro", e.target.value)}
                placeholder="Rua, Avenida, etc."
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="numero-pf">
                  Número <span className="text-destructive">*</span>{" "}
                </Label>
                <Input
                  id="numero-pf"
                  value={formData.numero}
                  onChange={(e) => onInputChange("numero", e.target.value)}
                  placeholder="123"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bairro-pf">
                Bairro <span className="text-destructive">*</span>{" "}
              </Label>
              <Input
                id="bairro-pf"
                value={formData.bairro}
                onChange={(e) => onInputChange("bairro", e.target.value)}
                placeholder="Bairro"
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="municipio-pf">
                  Município <span className="text-destructive">*</span>{" "}
                </Label>
                <Input
                  id="municipio-pf"
                  value={formData.municipio}
                  onChange={(e) => onInputChange("municipio", e.target.value)}
                  placeholder="Cidade"
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="uf-pf">
                  UF <span className="text-destructive">*</span>{" "}
                </Label>
                <Select
                  value={formData.uf}
                  onValueChange={(value) => onInputChange("uf", value)}
                  disabled={isLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Selecione">Selecione...</SelectItem>
                    {estadosDoBrasil.map((estado) => (
                      <SelectItem key={estado.label} value={estado.value}>
                        {estado.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-4 pt-8 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
          className="min-w-[120px]"
        >
          Cancelar
        </Button>
        <Button type="submit" className="gap-2 min-w-[180px]" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Cadastrando...
            </>
          ) : (
            <>Cadastrar Pessoa Física</>
          )}
        </Button>
      </div>
    </form>
  );
}
