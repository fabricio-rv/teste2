import { Building2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { FormDataPJ } from "@/DTO/clientes/cadastro";
import { maskCnpj } from "@/utils/format/cnpj";
import { formatPhone } from "@/utils/format/formatPhone";
import { maskPhoneBR } from "@/utils/format/phoneBR";

interface FormClientePJProps {
  formData: FormDataPJ;
  isLoading?: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onInputChange: (field: keyof FormDataPJ, value: string) => void;
  onCancel: () => void;
}

export function FormClientePJ({
  formData,
  isLoading = false,
  onSubmit,
  onInputChange,
  onCancel,
}: FormClientePJProps) {
  const handleCnpjChange = (value: string) => {
    const unmasked = maskCnpj(value);
    onInputChange("cnpjEmpresa", unmasked);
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
              <Building2 className="h-5 w-5" />
              Dados da Empresa
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cnpj">
                CNPJ <span className="text-destructive">*</span>
              </Label>
              <Input
                id="cnpj"
                value={maskCnpj(formData.cnpjEmpresa)}
                onChange={(e) => handleCnpjChange(e.target.value)}
                placeholder="00.000.000/0000-00"
                maxLength={18}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="inscricaoMunicipal">
                  Inscrição Municipal <span className="text-destructive">*</span>{" "}
                </Label>
                <Input
                  id="inscricaoMunicipal"
                  value={formData.inscricaoMunicipal}
                  onChange={(e) => onInputChange("inscricaoMunicipal", e.target.value)}
                  placeholder="Digite a IM"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email-pj">
                E-mail <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email-pj"
                type="email"
                value={formData.email}
                onChange={(e) => onInputChange("email", e.target.value)}
                placeholder="empresa@exemplo.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone-pj">
                Telefone <span className="text-destructive">*</span>
              </Label>
              <Input
                id="telefone-pj"
                value={formatPhone(formData.telefone)}
                onChange={(e) => handleTelefoneChange(e.target.value)}
                placeholder="(11) 99999-9999"
                required
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-4 pt-8 border-t">
        <Button type="button" variant="outline" onClick={onCancel} className="min-w-[120px]">
          Cancelar
        </Button>
        <Button type="submit" className="gap-2 min-w-[180px]" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Cadastrando...
            </>
          ) : (
            "Cadastrar Pessoa Jurídica"
          )}
        </Button>
      </div>
    </form>
  );
}
