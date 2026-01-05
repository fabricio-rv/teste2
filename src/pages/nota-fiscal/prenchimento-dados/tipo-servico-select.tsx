import { useQuery } from "@tanstack/react-query";
import { Loader2, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { ListCompanyActivitiesService } from "@/services/api/nota-fiscal/atividades-empresa.service";
import { ListaAtividadesSpService } from "@/services/api/nota-fiscal/atividades-sp.service";
import { httpClientInstance } from "@/services/httpClientInstance";
import { AtividadeEmpresaFormatada, AtividadeSPFormatada } from "@/DTO/nota-fiscal/atividades";


export function useTipoServico(municipioId?: string) {
    const atividadesSPService = useMemo(() => new ListaAtividadesSpService(httpClientInstance), []);
    const companyActivitiesService = useMemo(
        () => new ListCompanyActivitiesService(httpClientInstance),
        [],
    );

    const {
        data: atividadesSPData,
        isLoading: isLoadingSP,
        error: errorSP,
        refetch: refetchSP,
        isFetching: isFetchingSP,
    } = useQuery({
        queryKey: ["atividades-sp", municipioId],
        queryFn: async () => {
            const token = localStorage.getItem("token");
            if (!municipioId || municipioId !== "3550308") return [];
            try {
                return await atividadesSPService.exec(token || undefined);
            } catch (error) {
                console.error("Erro ao buscar atividades SP:", error);
                throw error;
            }
        },
        enabled: municipioId === "3550308",
        staleTime: 1000 * 60 * 30,
        gcTime: 1000 * 60 * 60,
        retry: 2,
    });

    const {
        data: companyActivitiesData,
        isLoading: isLoadingCompany,
        error: errorCompany,
        refetch: refetchCompany,
        isFetching: isFetchingCompany,
    } = useQuery({
        queryKey: ["company-activities", municipioId],
        queryFn: async () => {
            const token = localStorage.getItem("token");
            if (!municipioId || municipioId === "3550308") return [];
            try {
                return await companyActivitiesService.exec(token || undefined);
            } catch (error) {
                console.error("Erro ao buscar atividades da empresa:", error);
                throw error;
            }
        },
        enabled: !!municipioId && municipioId !== "3550308",
        staleTime: 1000 * 60 * 30,
        gcTime: 1000 * 60 * 60,
        retry: 2,
    });

    const atividadesSPFormatado: AtividadeSPFormatada[] = useMemo(() => {
        if (!atividadesSPData || !Array.isArray(atividadesSPData)) return [];

        return atividadesSPData.map((atividade) => ({
            label: atividade.descricao,
            value: atividade.codigo,
            descricaoCompleta: atividade.descricao,
            aliqota: atividade.aliqota,
        }));
    }, [atividadesSPData]);

    const companyActivitiesFormatado: AtividadeEmpresaFormatada[] = useMemo(() => {
        if (!companyActivitiesData || !Array.isArray(companyActivitiesData)) return [];

        return companyActivitiesData.map((activity) => ({
            label: activity.descricao,
            value: activity.codigo,
            servico: activity.servico || "",
        }));
    }, [companyActivitiesData]);

    const tiposServico = useMemo(() => {
        if (municipioId === "3550308") {
            return atividadesSPFormatado;
        } else if (municipioId && municipioId !== "3550308") {
            return companyActivitiesFormatado;
        }
        return [];
    }, [municipioId, atividadesSPFormatado, companyActivitiesFormatado]);

    const getServicoByCodigo = useCallback(
        (codigo: string): string => {
            if (!companyActivitiesData || !Array.isArray(companyActivitiesData)) return "";

            const activity = companyActivitiesData.find((a) => a.codigo === codigo);
            return activity?.servico || "";
        },
        [companyActivitiesData],
    );

    const getAliquotaSaoPaulo = useCallback(
        (codigo: string): number => {
            if (!atividadesSPData || !Array.isArray(atividadesSPData)) return 0;
            const atividade = atividadesSPData.find((a) => a.codigo === codigo);
            return atividade?.aliqota || 0;
        },
        [atividadesSPData],
    );

    const normalizeString = useCallback((str: string): string => {
        if (!str) return "";
        return str
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    }, []);

    const filtrarTiposServico = useCallback(
        (searchTerm: string) => {
            if (!searchTerm.trim()) return tiposServico;

            const searchNormalized = normalizeString(searchTerm);

            return tiposServico.filter((tipo) => {
                const labelNormalized = normalizeString(tipo.label);
                const valueNormalized = normalizeString(tipo.value);

                return (
                    labelNormalized.includes(searchNormalized) ||
                    valueNormalized.includes(searchNormalized)
                );
            });
        },
        [tiposServico, normalizeString]
    );

    const isLoading = useMemo(() => {
        if (!municipioId) return false;
        if (municipioId === "3550308") return isLoadingSP || isFetchingSP;
        return isLoadingCompany || isFetchingCompany;
    }, [municipioId, isLoadingSP, isFetchingSP, isLoadingCompany, isFetchingCompany]);

    const error = useMemo(() => {
        if (!municipioId) return null;
        if (municipioId === "3550308") return errorSP;
        return errorCompany;
    }, [municipioId, errorSP, errorCompany]);

    return {
        tiposServico,
        atividadesSPFormatado,
        companyActivitiesFormatado,
        atividadesSPData,
        companyActivitiesData,
        isLoading,
        error,
        isSaoPaulo: municipioId === "3550308",
        getServicoByCodigo,
        getAliquotaSaoPaulo,
        filtrarTiposServico,
        refetch: municipioId === "3550308" ? refetchSP : refetchCompany,
    };
}

export interface TipoServicoSelectProps {
    value: string;
    onChange: (value: string) => void;
    municipioId?: string;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    error?: string;
    onTipoSaoPauloChange?: (codigo: string, descricao: string, aliqota?: number) => void;
    onServicoChange?: (servico: string) => void;
}

export function TipoServicoSelect({
    value,
    onChange,
    municipioId,
    label = "Tipo do serviço",
    placeholder = "Selecione o tipo do serviço",
    disabled = false,
    error: propError,
    onTipoSaoPauloChange,
    onServicoChange,
}: TipoServicoSelectProps) {
    const {
        tiposServico,
        isLoading,
        isSaoPaulo,
        getServicoByCodigo,
        getAliquotaSaoPaulo,
        filtrarTiposServico,
        error: hookError,
    } = useTipoServico(municipioId);

    const [searchTerm, setSearchTerm] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    const error = propError || (hookError instanceof Error ? hookError.message : hookError);

    const tiposServicoFiltrados = useMemo(() => {
        return filtrarTiposServico(searchTerm);
    }, [tiposServico, searchTerm, filtrarTiposServico]);

    useEffect(() => {
        if (value && !isSaoPaulo) {
            const servico = getServicoByCodigo(value);
            onServicoChange?.(servico);
        }
    }, [value, isSaoPaulo, getServicoByCodigo, onServicoChange]);

    const handleValueChange = (newValue: string) => {
        onChange(newValue);
        setIsOpen(false);
        setSearchTerm("");

        if (isSaoPaulo && newValue) {
            const atividade = tiposServico.find((t) => t.value === newValue);
            if (atividade) {
                const aliqota = getAliquotaSaoPaulo(newValue);
                onTipoSaoPauloChange?.(newValue, atividade.label, aliqota);
            }
        }
    };

    const tipoSelecionadoLabel = useMemo(() => {
        if (!value) return "";
        return tiposServico.find(t => t.value === value)?.label || "";
    }, [value, tiposServico]);

    const handleOpenChange = (open: boolean) => {
        setIsOpen(open);
        if (!open) {
            setSearchTerm("");
        }
    };

    if (!municipioId) {
        return (
            <div className="space-y-2">
                <Label className="text-base">
                    {label}
                </Label>
                <Select disabled={true}>
                    <SelectTrigger>
                        <SelectValue placeholder="Selecione primeiro o município" />
                    </SelectTrigger>
                </Select>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <Label className="text-base">
                {label}
            </Label>

            <Select
                value={value}
                onValueChange={handleValueChange}
                disabled={disabled || isLoading}
                open={isOpen}
                onOpenChange={handleOpenChange}
            >
                <SelectTrigger className="w-full">
                    <SelectValue placeholder={isLoading ? "Carregando..." : placeholder}>
                        {tipoSelecionadoLabel && (
                            <div className="truncate">{tipoSelecionadoLabel}</div>
                        )}
                    </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-[400px] w-[var(--radix-select-trigger-width)]">

                    <div className="sticky top-0 z-10 bg-background p-2 border-b">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Digite para buscar..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9 text-sm"
                                onClick={(e) => e.stopPropagation()}
                                autoFocus={isOpen}
                            />
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            <span className="text-sm text-muted-foreground">
                                {isSaoPaulo
                                    ? "Carregando tipos de serviço para São Paulo..."
                                    : "Carregando tipos de serviço..."}
                            </span>
                        </div>
                    ) : tiposServicoFiltrados.length === 0 ? (
                        <div className="py-8 text-center">
                            <p className="text-sm text-muted-foreground">
                                {searchTerm
                                    ? `Nenhum tipo de serviço encontrado para "${searchTerm}". Tente outro termo.`
                                    : "Nenhum tipo de serviço disponível."}
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-y-auto max-h-60">
                                {tiposServicoFiltrados.map((tipo) => (
                                    <SelectItem
                                        key={tipo.value}
                                        value={tipo.value}
                                        className="
                      cursor-pointer
                      data-[highlighted]:bg-green-100
                      data-[highlighted]:text-green-900
                      data-[state=checked]:bg-green-200
                      data-[state=checked]:text-green-900
                      focus:bg-green-100
                      truncate
                    "
                                    >
                                        <div className="flex flex-col">
                                            <span className="font-medium truncate">{tipo.label}</span>
                                            
                                        </div>
                                    </SelectItem>
                                ))}
                            </div>
                            {!searchTerm && tiposServico.length > 20 && (
                                <div className="px-3 py-2 text-xs text-muted-foreground border-t bg-muted/30">
                                    ⓘ Use a busca acima para encontrar tipos de serviço específicos.
                                </div>
                            )}
                        </>
                    )}
                </SelectContent>
            </Select>

            {error && (
                <p className="text-sm text-destructive flex items-center gap-1">
                    <span>⚠️</span>
                    {error}
                </p>
            )}
        </div>
    );
}