import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Building2, User } from "lucide-react";
import { useState } from "react";

interface ItemClienteProps {
  id: number;
  name: string;
  status: boolean;
  dataDeCriacao: string;
  cpfCnpj: string;
  handlePress: () => void;
  updateStatusDisabled?: boolean;
  handleUpdateStatus: (id: number, novoStatus: boolean) => Promise<void> | void;
  tipoCliente?: number;
}

export default function ItemCliente({
  id,
  name,
  status,
  dataDeCriacao,
  cpfCnpj,
  handlePress,
  updateStatusDisabled = false,
  handleUpdateStatus,
  tipoCliente = 1,
}: ItemClienteProps) {
  const [localStatus, setLocalStatus] = useState(status);
  const [isUpdating, setIsUpdating] = useState(false);

  let formattedDate = "Data não disponível";
  try {
    if (dataDeCriacao) {
      formattedDate = format(new Date(dataDeCriacao), "dd/MM/yyyy", { locale: ptBR });
    }
  } catch (error) {
    console.error("Erro ao formatar data:", error);
  }

  const formatCpfCnpj = (value: string) => {
    if (!value) return "";
    const cleanValue = value.replace(/\D/g, "");

    if (cleanValue.length === 11) {
      return cleanValue.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    }
    if (cleanValue.length === 14) {
      return cleanValue.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    }
    return value;
  };

  const formattedCpfCnpj = formatCpfCnpj(cpfCnpj);
  const documentType = cpfCnpj?.length === 11 ? "CPF" : "CNPJ";

  const handleStatusChange = async () => {
    if (isUpdating || updateStatusDisabled) return;

    const novoStatus = !localStatus;

    setIsUpdating(true);

    try {
      setLocalStatus(novoStatus);
      await handleUpdateStatus(id, novoStatus);
    } catch (error) {
      setLocalStatus(status);
      console.error("Erro ao atualizar status:", error);
      alert("Erro ao atualizar status do cliente. Tente novamente.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex items-center justify-between p-4 bg-card border rounded-lg hover:bg-green-100 transition-colors">
      <button
        className="flex items-center gap-4 flex-1 cursor-pointer text-left bg-transparent border-none p-0"
        onClick={handlePress}
        type="button"
      >
        <div className="p-2 rounded-full bg-primary/10">
          {tipoCliente === 1 ? (
            <User className="h-6 w-6 text-primary" />
          ) : (
            <Building2 className="h-6 w-6 text-primary" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold truncate">{name}</h3>
          </div>
          {formattedCpfCnpj && (
            <p className="text-sm text-muted-foreground truncate">
              {documentType}: {formattedCpfCnpj}
            </p>
          )}
          <p className="text-xs text-muted-foreground">Cadastrado em: {formattedDate}</p>
        </div>
      </button>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2">
            {isUpdating ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            ) : (
              <span
                className={`text-sm font-medium ${localStatus ? "text-green-600" : "text-gray-500"}`}
              >
                {localStatus ? "Ativo" : "Inativo"}
              </span>
            )}

            <button
              type="button"
              className={`
                relative inline-flex h-6 w-11 items-center rounded-full
                transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2
                ${isUpdating || updateStatusDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                ${localStatus ? "bg-green-600" : "bg-gray-300"}
              `}
              onClick={handleStatusChange}
              disabled={isUpdating || updateStatusDisabled}
              aria-label={localStatus ? "Desativar cliente" : "Ativar cliente"}
            >
              <span
                className={`
                  inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300
                  ${localStatus ? "translate-x-6" : "translate-x-1"}
                `}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
