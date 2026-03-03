import { ArrowRight, RefreshCw, Zap } from "lucide-react";
import type { TipoPix } from "./usePixPayment";

interface PixTipoSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (tipo: TipoPix) => void;
  isLoading?: boolean;
}

export function PixTipoSelectorModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
}: PixTipoSelectorModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Como deseja pagar?</h2>
          <button
            onClick={onClose}
            className="rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-gray-500">
            Escolha se deseja fazer um pagamento único ou configurar uma cobrança mensal automática.
          </p>

          <button
            onClick={() => onConfirm("avulso")}
            disabled={isLoading}
            className="group flex w-full items-start gap-4 rounded-xl border-2 border-gray-200 p-4 text-left transition hover:border-blue-500 hover:bg-blue-50 disabled:opacity-50"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 group-hover:bg-blue-200">
              <Zap size={20} />
            </div>
            <div>
              <p className="font-medium text-gray-900">PIX avulso</p>
              <p className="text-sm text-gray-500">
                Pagamento único. Você precisará pagar manualmente toda vez que quiser renovar.
              </p>
            </div>
            <ArrowRight size={18} className="ml-auto mt-1 shrink-0 text-gray-400 group-hover:text-blue-500" />
          </button>

          <button
            onClick={() => onConfirm("recorrente")}
            disabled={isLoading}
            className="group flex w-full items-start gap-4 rounded-xl border-2 border-gray-200 p-4 text-left transition hover:border-green-500 hover:bg-green-50 disabled:opacity-50"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-600 group-hover:bg-green-200">
              <RefreshCw size={20} />
            </div>
            <div>
              <p className="font-medium text-gray-900">PIX recorrente</p>
              <p className="text-sm text-gray-500">
                Cobrança mensal automática via PIX. Mais prático, sem precisar pagar todo mês.
              </p>
            </div>
            <ArrowRight size={18} className="ml-auto mt-1 shrink-0 text-gray-400 group-hover:text-green-500" />
          </button>
        </div>

        <button
          onClick={onClose}
          className="mt-4 w-full text-center text-sm text-gray-400 hover:text-gray-600"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
