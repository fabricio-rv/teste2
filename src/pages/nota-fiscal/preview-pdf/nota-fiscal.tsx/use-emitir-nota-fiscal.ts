import { useState } from "react";
import { startOfDay, endOfDay, addMinutes } from "date-fns";
import { NewNF, CreateAgendamentoDeNotaDTO } from "@/DTO/nota-fiscal/nova-nota";
import { GenerateNFService } from "@/services/api/nota-fiscal/generate-nf.service";
import { ListNFService } from "@/services/api/nota-fiscal/list-nf.service";
import { GenerateBoletoService } from "@/services/api/nota-fiscal/generate-boleto.service";

interface UseEmitirNotaFiscalProps {
    onSuccess?: () => void;
    onError?: (error: string) => void;
}

export function useEmitirNotaFiscal({ onSuccess, onError }: UseEmitirNotaFiscalProps = {}) {
    const [loading, setLoading] = useState(false);
    const [isPolling, setIsPolling] = useState(false);

    const generateNFService = new GenerateNFService();
    const listNFService = new ListNFService();
    const generateBoletoService = new GenerateBoletoService();

    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    const formatAgendamentoData = (dataAgendamento?: string) => {
        if (!dataAgendamento) return null;

        const selectedDate = new Date(dataAgendamento);
        const dateWith3Minutes = addMinutes(selectedDate, 3);
        const utcDate = new Date(dateWith3Minutes.getTime() - (3 * 60 * 60 * 1000));
        return utcDate.toISOString();
    };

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
        let notaFiscalId: number | null = null;
        const token = localStorage.getItem("token") || undefined;

        try {
            console.log("🚀 Iniciando processo de emissão da nota fiscal...");

            let createAgendamentoDeNotaDTO: CreateAgendamentoDeNotaDTO | undefined = undefined;

            if (hasSchedule && dataAgendamento) {
                const formattedDate = formatAgendamentoData(dataAgendamento);
                if (formattedDate) {
                    createAgendamentoDeNotaDTO = {
                        comAgendamento: true,
                        diaDoMesAgendado: 1, // Default como no app
                        startDateAgendamento: formattedDate,
                        endDateAgendamento: formattedDate,
                    };
                }
            }

            const generateNFPayload = {
                novaNota,
                createAgendamentoDeNotaDTO,
            };

            console.log("📤 Payload para emissão:", JSON.stringify(generateNFPayload, null, 2));

            console.log("⏳ Emitindo nota fiscal...");
            const response = await generateNFService.exec(generateNFPayload, token);

            console.log("✅ Nota enviada para processamento:", response);
            notaFiscalId = response.notaId;

            console.log("🔍 Iniciando polling para verificar processamento...");
            setIsPolling(true);
            let foundNota = null;
            let pollingAttempts = 0;

            for (let i = 0; i < 5; i++) {
                pollingAttempts = i + 1;
                console.log(`🔄 Polling tentativa ${pollingAttempts}/5...`);

                await delay(3000); 
                try {
                    const listResponse = await listNFService.exec({
                        page: 1,
                        limit: 10,
                        dataInicio: startOfDay(new Date()),
                        dataFim: endOfDay(new Date()),
                        search: "",
                    }, token);

                    console.log(`📊 Resposta do polling ${pollingAttempts}:`, listResponse.list.length, "notas encontradas");

                    if (listResponse.list?.length > 0 && listResponse.list[0]?.numeroNota > 0) {
                        foundNota = listResponse.list[0];
                        console.log("🎉 Nota encontrada no polling:", foundNota);
                        break;
                    }
                } catch (pollError) {
                    console.warn(`⚠️ Polling falhou na tentativa ${pollingAttempts}:`, pollError);
                }
            }

            setIsPolling(false);

            if (!foundNota) {
                console.warn("⚠️ Nota não encontrada após polling, redirecionando para lista...");
                onError?.("Sua nota está sendo processada. Consulte-a na lista.");
                return;
            }

            if (generateBoleto && notaFiscalId) {
                console.log("💰 Gerando boleto...");

                const valorEmCentavos = Math.round(novaNota.valorTotal * 100);
                const boletoPayload = {
                    clienteId: novaNota.clientId,
                    valorCentavos: valorEmCentavos,
                    descricao: novaNota.descricao,
                    metodoPagamento: "boleto",
                    notaFiscalId: notaFiscalId,
                };

                console.log("📤 Payload do boleto:", JSON.stringify(boletoPayload, null, 2));

                const boletoResponse = await generateBoletoService.exec(boletoPayload, token);
                //boletoPdfUrl = boletoResponse.pdfUrl;

                console.log("✅ Boleto gerado com sucesso:", boletoResponse);
            }

            if (hasSchedule && createAgendamentoDeNotaDTO?.comAgendamento) {
                console.log("📅 Nota agendada, redirecionando para notas agendadas...");
                onSuccess?.();
                return;
            }

            console.log("🎉 Processo concluído com sucesso!");
            onSuccess?.();

            

        } catch (error: any) {
            console.error("❌ Erro no processo de emissão:", error);

            onError?.(
                error.message ||
                "Ocorreu um erro ao emitir a nota fiscal"
            );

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