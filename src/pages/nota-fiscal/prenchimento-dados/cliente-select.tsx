// components/form/cliente-select.tsx
import { User } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { ListaClentesService } from "@/services/nota-fiscal/listar-cliente";
import { httpClientInstance } from "@/services/httpClientInstance";

interface ClienteSelectProps {
    value: string;
    onChange: (value: string) => void;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    error?: string;
}

export function ClienteSelect({
    value,
    onChange,
    label = "Qual o cliente?",
    placeholder = "Selecione um cliente",
    disabled = false,
    error,
}: ClienteSelectProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const listCustomersService = new ListaClentesService(httpClientInstance);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 300);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    const { data: clientesData, isLoading } = useQuery({
        queryKey: ["clientes", debouncedSearch],
        queryFn: async () => {
            const token = localStorage.getItem("token");
            return await listCustomersService.exec({
                page: 1,
                limit: 100,
                search: debouncedSearch || undefined,
            }, token || undefined);
        },
        staleTime: 1000 * 60 * 5,
        retry: 2,
    });

    const formatNomeCliente = (cliente: any) => {
        let nome = cliente.clienteFisico?.nome ??
            cliente.clienteJuridico?.empresa?.razaoSocial ??
            "Nome não disponível";

        if (nome && typeof nome === 'string' && nome.trim() !== '') {
            nome = nome
                .split(" ")
                .map((word: string) => {
                    if (!word || typeof word !== 'string') return '';
                    const wordLowerCase = word.toLowerCase();
                    if (wordLowerCase.length === 1) return wordLowerCase;
                    return `${wordLowerCase[0].toUpperCase()}${wordLowerCase.slice(1)}`;
                })
                .join(" ")
                .trim();
        }
        return nome;
    };

    const clientesAtivos = clientesData?.clientes?.filter(cliente => cliente.status) || [];

    const clientesOrdenados = [...clientesAtivos].sort((a, b) => {
        const nomeA = formatNomeCliente(a).toLowerCase();
        const nomeB = formatNomeCliente(b).toLowerCase();
        return nomeA.localeCompare(nomeB);
    });

    const handleValueChange = (newValue: string) => {
        onChange(newValue);

        const clienteSelecionado = clientesOrdenados.find(c => c.id.toString() === newValue);
        if (clienteSelecionado) {
            console.log("Cliente selecionado:", {
                id: clienteSelecionado.id,
                nome: formatNomeCliente(clienteSelecionado),
                tipo: clienteSelecionado.tipoCliente === 1 ? "Pessoa Física" : "Pessoa Jurídica"
            });
        }
    };

    return (
        <div className="space-y-2">
            <Label className="flex items-center gap-2 text-base">
                <User className="h-4 w-4" />
                {label}
            </Label>

            <Select
                value={value}
                onValueChange={handleValueChange}
                disabled={disabled || isLoading}
            >
                <SelectTrigger className="w-full">
                    <SelectValue placeholder={isLoading ? "Carregando clientes..." : placeholder} />
                </SelectTrigger>
                <SelectContent className="max-h-80">
                    <div className="sticky top-0 z-10 bg-background p-2 border-b">
                        <input
                            type="text"
                            placeholder="Buscar cliente..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full p-2 border rounded text-sm"
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>

                    {isLoading ? (
                        <div className="py-4 text-center text-sm text-muted-foreground">
                            Carregando clientes...
                        </div>
                    ) : clientesOrdenados.length === 0 ? (
                        <div className="py-4 text-center text-sm text-muted-foreground">
                            {debouncedSearch ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"}
                        </div>
                    ) : (
                        <>
                            {clientesOrdenados.map((cliente) => (
                                <SelectItem
                                    key={cliente.id}
                                    value={cliente.id.toString()}
                                    className="
                                        cursor-pointer
                                        data-[highlighted]:bg-green-100
                                        data-[highlighted]:text-green-900
                                        data-[state=checked]:bg-green-200
                                        data-[state=checked]:text-green-900
                                        focus:bg-green-100
                                    "
                                >
                                    <div className="flex flex-col">
                                        <span className="font-medium">{formatNomeCliente(cliente)}</span>
                                    </div>
                                </SelectItem>
                            ))}
                        </>
                    )}
                </SelectContent>
            </Select>

            {error && (
                <p className="text-sm text-destructive">{error}</p>
            )}

            {clientesData && (
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                        {clientesData.totalClientesAtivos} cliente(s) ativo(s)
                    </span>
                    <span>
                        Total: {clientesData.total}
                    </span>
                </div>
            )}
        </div>
    );
}