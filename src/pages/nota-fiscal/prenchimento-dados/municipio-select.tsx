import { MapPin, Search } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useMemo, useCallback } from "react";
import { MunicipioItem, MunicipioSelectProps } from "@/DTO/nota-fiscal/municipio";
import { ListMunicipiosService } from "@/services/api/nota-fiscal/municipios.service";

const MUNICIPIOS_PRIORITARIOS = [
    { id: 3550308, nome: "São Paulo", uf: "SP" },
    { id: 3518800, nome: "Guarulhos", uf: "SP" },
    { id: 3304557, nome: "Rio de Janeiro", uf: "RJ" },
    { id: 3106200, nome: "Belo Horizonte", uf: "MG" },
    { id: 5300108, nome: "Brasília", uf: "DF" },
    { id: 2927408, nome: "Salvador", uf: "BA" },
    { id: 2304400, nome: "Fortaleza", uf: "CE" },
    { id: 4106902, nome: "Curitiba", uf: "PR" },
    { id: 4314902, nome: "Porto Alegre", uf: "RS" },
    { id: 1302603, nome: "Manaus", uf: "AM" },
];

export function useMunicipios(searchTerm = "") {
    const [search, setSearch] = useState(searchTerm);

    const listMunicipiosService = new ListMunicipiosService();

    const { data: municipiosData, isLoading, error } = useQuery({
        queryKey: ["municipios"],
        queryFn: async () => {
            return await listMunicipiosService.exec();
        },
        staleTime: 1000 * 60 * 60 * 24, 
    });

    const normalizeString = useCallback((str: string): string => {
        if (!str) return "";
        return str
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }, []);

    const municipiosFormatado = useMemo(() => {
        if (!municipiosData) return [];

        const todosMunicipios = municipiosData.map((municipio) => ({
            label: `${municipio.nome} - ${municipio?.microrregiao?.mesorregiao?.UF?.sigla}`,
            value: municipio.id.toString(),
        }));

        if (!search.trim()) {
            const resultado: MunicipioItem[] = [];

            MUNICIPIOS_PRIORITARIOS.forEach(prioritario => {
                const municipioEncontrado = todosMunicipios.find(
                    m => m.value === prioritario.id.toString()
                );

                if (municipioEncontrado) {
                    resultado.push(municipioEncontrado);
                } else {
                    resultado.push({
                        label: `${prioritario.nome} - ${prioritario.uf}`,
                        value: prioritario.id.toString(),
                    });
                }
            });

            const idsPrioritarios = MUNICIPIOS_PRIORITARIOS.map(p => p.id.toString());
            const outrosMunicipios = todosMunicipios
                .filter(m => !idsPrioritarios.includes(m.value))
                .slice(0, 30); 

            return [...resultado, ...outrosMunicipios];
        }

        const searchNormalized = normalizeString(search);
        const municipiosFiltrados = todosMunicipios
            .filter((municipio) =>
                normalizeString(municipio.label).includes(searchNormalized)
            )
            .slice(0, 100); 

        return municipiosFiltrados.sort((a, b) => {
            const isAPrioritario = MUNICIPIOS_PRIORITARIOS.some(
                p => p.id.toString() === a.value
            );
            const isBPrioritario = MUNICIPIOS_PRIORITARIOS.some(
                p => p.id.toString() === b.value
            );

            if (isAPrioritario && !isBPrioritario) return -1;
            if (!isAPrioritario && isBPrioritario) return 1;

            return a.label.localeCompare(b.label);
        });
    }, [municipiosData, search, normalizeString]);

    const isMunicipioSaoPaulo = useCallback((municipioValue: string): boolean => {
        if (!municipioValue) return false;

        if (municipioValue === "3550308") return true;

        if (!municipiosData) return false;

        const municipioCompleto = municipiosData.find(
            m => m.id.toString() === municipioValue
        );

        if (!municipioCompleto) return false;

        const nomeNormalizado = normalizeString(municipioCompleto.nome);
        return nomeNormalizado.includes("são paulo") ||
            nomeNormalizado.includes("sao paulo");
    }, [municipiosData, normalizeString]);

    return {
        municipios: municipiosData,
        municipiosFormatado,
        isLoading,
        error,
        search,
        setSearch,
        isMunicipioSaoPaulo,
    };
}

export function MunicipioSelect({
    value,
    onChange,
    label = "Município de prestação do serviço",
    placeholder = "Selecione o município",
    disabled = false,
    error,
    showSearch = true,
    onSearch,
}: MunicipioSelectProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    const {
        municipiosFormatado,
        isLoading,
        setSearch,
    } = useMunicipios(debouncedSearch);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setSearch(searchTerm);
            onSearch?.(searchTerm);
        }, 500);

        return () => clearTimeout(timer);
    }, [searchTerm, setSearch, onSearch]);

    const handleValueChange = (newValue: string) => {
        onChange(newValue);
        setIsOpen(false);

        const municipioSelecionado = municipiosFormatado.find(m => m.value === newValue);
        if (municipioSelecionado) {
            console.log("Município selecionado:", municipioSelecionado);
        }
    };

    const municipioSelecionadoLabel = useMemo(() => {
        if (!value) return "";
        return municipiosFormatado.find(m => m.value === value)?.label || "";
    }, [value, municipiosFormatado]);

    return (
        <div className="space-y-2">
            <Label className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4" />
                {label}
            </Label>

            <Select
                value={value}
                onValueChange={handleValueChange}
                disabled={disabled || isLoading}
                open={isOpen}
                onOpenChange={setIsOpen}
            >
                <SelectTrigger
                    className="w-full"
                    onClick={() => !disabled && !isLoading && setIsOpen(true)}
                >
                    <SelectValue placeholder={isLoading ? "Carregando..." : placeholder}>
                        {municipioSelecionadoLabel && (
                            <div className="truncate">{municipioSelecionadoLabel}</div>
                        )}
                    </SelectValue>
                </SelectTrigger>

                <SelectContent
                    className="max-h-80 w-[var(--radix-select-trigger-width)]"
                    position="popper"
                    align="start"
                >
                    {showSearch && (
                        <div className="sticky top-0 z-10 bg-background p-2 border-b">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Digite para buscar município..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-9 text-sm"
                                    onClick={(e) => e.stopPropagation()}
                                    autoFocus
                                />
                            </div>
                        </div>
                    )}

                    {!searchTerm && municipiosFormatado.length > 0 && (
                        <div className="px-3 py-2 text-xs text-muted-foreground bg-muted/30">
                            ⓘ Digite para buscar entre todos os municípios do Brasil
                        </div>
                    )}

                    {isLoading ? (
                        <div className="py-8 text-center">
                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground">
                                Carregando municípios...
                            </p>
                        </div>
                    ) : municipiosFormatado.length === 0 ? (
                        <div className="py-8 text-center">
                            <p className="text-sm text-muted-foreground">
                                {searchTerm
                                    ? "Nenhum município encontrado. Tente buscar com outro termo."
                                    : "Nenhum município disponível"}
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-y-auto max-h-60">
                                {municipiosFormatado.map((municipio) => {
                                    const isPrioritario = MUNICIPIOS_PRIORITARIOS.some(
                                        p => p.id.toString() === municipio.value
                                    );

                                    return (
                                        <SelectItem
                                            key={municipio.value}
                                            value={municipio.value}
                                            className={`
                                                cursor-pointer
                                                data-[highlighted]:bg-green-100
                                                data-[highlighted]:text-green-900
                                                data-[state=checked]:bg-green-200
                                                data-[state=checked]:text-green-900
                                                focus:bg-green-100
                                                truncate
                                                ${isPrioritario ? 'font-semibold' : ''}
                                            `}
                                        >
                                            <div className="flex items-center gap-2">
                                                <span>{municipio.label}</span>
                                            </div>
                                        </SelectItem>
                                    );
                                })}
                            </div>

                            {searchTerm && municipiosFormatado.length >= 100 && (
                                <div className="px-3 py-2 text-xs text-muted-foreground border-t bg-muted/30">
                                    Mostrando os 100 primeiros resultados. Refine sua busca para resultados mais específicos.
                                </div>
                            )}
                        </>
                    )}
                </SelectContent>
            </Select>

            {error && (
                <p className="text-sm text-destructive">{error}</p>
            )}
        </div>
    );
}