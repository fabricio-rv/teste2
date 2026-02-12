import { useNavigate } from "@tanstack/react-router";
import { endOfDay, startOfDay } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";
import type { CreateAgendamentoDeNotaDTO, NewNF, NFDTO } from "@/DTO/nota-fiscal/nova-nota";
import { GenerateBoletoService } from "@/services/api/nota-fiscal/generate-boleto.service";
import { GenerateNFService } from "@/services/api/nota-fiscal/generate-nf.service";
import { ListNFService } from "@/services/api/nota-fiscal/list-nf.service";
import { httpClientInstance } from "@/services/httpClientInstance";

interface UseEmitirNotaFiscalProps {
  onSuccess?: (notaId: number, boletoUri?: string) => void;
  onError?: (error: string) => void;
}

export function useEmitirNotaFiscal({ onSuccess, onError }: UseEmitirNotaFiscalProps = {}) {
  const [loading, setLoading] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const navigate = useNavigate();
  const generateNFService = new GenerateNFService(httpClientInstance);
  const listNFService = new ListNFService();
  const generateBoletoService = new GenerateBoletoService();

  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const emitirNotaFiscal = async ({
    novaNota,
    hasSchedule,
    generateBoleto,
    dataAgendamento,
  }: {
    novaNota: NewNF;
    hasSchedule: boolean;
    generateBoleto: boolean;
    dataAgendamento?: string;
  }) => {
    if (loading) return;

    setLoading(true);
    let boletoPdfUrl: string | null = null;
    let notaFiscalId: number | null = null;
    const token = localStorage.getItem("token") || undefined;

    try {
      let createAgendamentoDeNotaDTO: CreateAgendamentoDeNotaDTO | undefined;

      const selectedDate = dataAgendamento ? new Date(`${dataAgendamento}T09:00:00`) : new Date();
      const formattedDate = selectedDate.toISOString();

      if (hasSchedule && dataAgendamento) {
        if (formattedDate) {
          createAgendamentoDeNotaDTO = {
            comAgendamento: true,
            diaDoMesAgendado: 1,
            startDateAgendamento: formattedDate,
            endDateAgendamento: formattedDate,
          };
        }
      } else {
        createAgendamentoDeNotaDTO = {
          comAgendamento: false,
          diaDoMesAgendado: 1,
          startDateAgendamento: formattedDate,
          endDateAgendamento: formattedDate,
        };
      }

      const payload = {
        novaNota,
        createAgendamentoDeNotaDTO,
      };

      const response = await generateNFService.exec(payload);

      notaFiscalId = response.notaId;

      setIsPolling(true);
      let foundNota = null;
      let pollingAttempts = 0;

      if (createAgendamentoDeNotaDTO?.comAgendamento) {
        toast.success("Nota agendada com sucesso!");
        navigate({ to: "/nota-fiscal/consultarNFBoleto" });
      }
      for (let i = 0; i < 10; i++) {
        pollingAttempts = i + 1;

        await delay(3000);
        try {
          const listResponse = await listNFService.exec(
            {
              page: 1,
              limit: 50,
              dataInicio: startOfDay(new Date()),
              dataFim: endOfDay(new Date()),
              search: "",
            },
            token,
          );

          if (listResponse.list?.length > 0) {
            if (notaFiscalId) {
              foundNota = listResponse.list.find((n: NFDTO) => n.id === notaFiscalId);
            }

            if (!foundNota) {
              foundNota = listResponse.list.find((n: NFDTO) => n.numeroNota > 0);
            }

            if (foundNota) {
              break;
            }
          }
        } catch (pollError) {
          console.warn(`⚠️ Polling falhou na tentativa ${pollingAttempts}:`, pollError);
        }
      }

      setIsPolling(false);

      if (!foundNota) {
        console.warn("⚠️ Nota não encontrada após polling");
        if (hasSchedule && createAgendamentoDeNotaDTO?.comAgendamento) {
          onSuccess?.(response.notaId);
          return;
        } else {
          onError?.("Sua nota está sendo processada. Consulte-a na lista.");
          navigate({ to: "/nota-fiscal/consultarNFBoleto" });
          return;
        }
      }

      if (generateBoleto && notaFiscalId) {
        const valorEmCentavos = Math.round(novaNota.valorTotal * 100);
        const boletoPayload = {
          clienteId: novaNota.clientId,
          valorCentavos: valorEmCentavos,
          descricao: novaNota.descricao,
          metodoPagamento: "boleto",
          notaFiscalId: notaFiscalId,
        };

        try {
          const boletoResponse = await generateBoletoService.exec(boletoPayload, token);
          boletoPdfUrl = boletoResponse.pdfUrl;
        } catch (boletoError) {
          console.error("❌ Erro ao gerar boleto:", boletoError);
        }
      }

      if (hasSchedule && createAgendamentoDeNotaDTO?.comAgendamento) {
        onSuccess?.(notaFiscalId, boletoPdfUrl || undefined);
        return;
      }

      onSuccess?.(notaFiscalId, boletoPdfUrl || undefined);
    } catch (error: unknown) {
      console.error("❌ Erro no processo de emissão:", error);
      if (error instanceof Error) {
        onError?.(error.message || "Ocorreu um erro ao emitir a nota fiscal");
      }
    } finally {
      setLoading(false);
      setIsPolling(false);
    }
  };

  return {
    loading,
    isPolling,
    emitirNotaFiscal,
  };
}
