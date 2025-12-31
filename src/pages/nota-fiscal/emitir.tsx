// pages/notas-fiscais/emitir.tsx
import { ArrowLeft, Calendar, DollarSign, FileText, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import Checkbox from "@/utils/checkbox";
import { ClienteSelect } from "./prenchimento-dados/cliente-select";

export default function EmitirNotaFiscal() {
    const navigate = useNavigate();

    // Estados iniciais (iguais ao app)
    const [customerCollectTaxes, setCustomerCollectTaxes] = useState(false);
    const [hasSchedule, setHasSchedule] = useState(false);
    const [isSaoPauloSelected, setIsSaoPauloSelected] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Estados para os campos do formulário
    const [formData, setFormData] = useState({
        clientId: "",
        naturezaDoServico: "",
        codigoMunicipio: "",
        codigoTributacaoMunicipio: "",
        descricaoServico: "",
        valor: "",
        day: "",
        tipoServico: ""
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            console.log("Dados do formulário:", formData);
            // Simulação de processamento
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Aqui você redirecionaria para a pré-visualização
            // navigate({ to: "/notas-fiscais/preview" });
            alert("Pré-nota gerada com sucesso! (Redirecionaríamos para visualização)");

        } catch (error) {
            console.error("Erro:", error);
            alert("Erro ao gerar pré-nota");
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background text-foreground">
            <div className="container mx-auto px-4 py-8">
                {/* Cabeçalho */}
                <div className="mb-8">
                    <Button
                        variant="ghost"
                        onClick={() => navigate({ to: "/" })}
                        className="gap-2 mb-4"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Voltar para o dashboard
                    </Button>

                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-lg bg-primary/10">
                            <FileText className="h-8 w-8 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">Emitir Nota Fiscal</h1>
                            <p className="text-muted-foreground">
                                Preencha os dados para emitir uma nova nota fiscal
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid gap-6">
                        <Card>
                            <CardContent className="space-y-6">
                                {/* Cliente */}
                                <ClienteSelect
                                    value={formData.clientId}
                                    onChange={(value) => handleInputChange("clientId", value)}
                                />

                                {/* Natureza do Serviço */}
                                <div className="space-y-2">
                                    <Label className="text-base">Natureza do serviço:</Label>
                                    <Select
                                        value={formData.naturezaDoServico}
                                        onValueChange={(value) => handleInputChange("naturezaDoServico", value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione a natureza do serviço" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {/* TODO: Adicionar dados da API */}
                                            <SelectItem value="1.01">Serviços de informática</SelectItem>
                                            <SelectItem value="1.02">Consultoria técnica</SelectItem>
                                            <SelectItem value="1.03">Serviços de engenharia</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Município */}
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2 text-base">
                                        <MapPin className="h-4 w-4" />
                                        Município de prestação do serviço
                                    </Label>
                                    <Select
                                        value={formData.codigoMunicipio}
                                        onValueChange={(value) => handleInputChange("codigoMunicipio", value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione o município" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {/* TODO: Adicionar dados de municípios da API */}
                                            <SelectItem value="3550308">São Paulo - SP</SelectItem>
                                            <SelectItem value="3304557">Rio de Janeiro - RJ</SelectItem>
                                            <SelectItem value="3106200">Belo Horizonte - MG</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Tipo do Serviço */}
                                <div className="space-y-2">
                                    <Label className="text-base">Tipo do serviço:</Label>
                                    <Select
                                        value={formData.codigoTributacaoMunicipio}
                                        onValueChange={(value) => handleInputChange("codigoTributacaoMunicipio", value)}
                                        disabled={isSaoPauloSelected}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione o tipo do serviço" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {/* TODO: Adicionar dados da API baseado no município */}
                                            <SelectItem value="14.01">Desenvolvimento de software</SelectItem>
                                            <SelectItem value="14.02">Manutenção de software</SelectItem>
                                            <SelectItem value="14.03">Consultoria em TI</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {isSaoPauloSelected && (
                                        <p className="text-sm text-muted-foreground">
                                            Para São Paulo, o tipo de serviço será definido automaticamente.
                                        </p>
                                    )}
                                </div>

                                {/* Descrição do Serviço */}
                                <div className="space-y-2">
                                    <Label className="text-base">Qual a descrição do serviço:</Label>
                                    <Textarea
                                        value={formData.descricaoServico}
                                        onChange={(e) => handleInputChange("descricaoServico", e.target.value)}
                                        placeholder="Descreva o seu serviço"
                                        className="min-h-[120px]"
                                    />
                                </div>

                                {/* Valor Total */}
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2 text-base">
                                        <DollarSign className="h-4 w-4" />
                                        Valor total (R$):
                                    </Label>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={formData.valor}
                                        onChange={(e) => handleInputChange("valor", e.target.value)}
                                        placeholder="Digite o valor total"
                                        className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    />
                                </div>

                                {/* Checkboxes */}
                                <div className="space-y-4 pt-4 border-t">
                                    <Checkbox
                                        checked={customerCollectTaxes}
                                        onChange={setCustomerCollectTaxes}
                                    >
                                        Cliente recolherá os impostos
                                    </Checkbox>

                                    <Checkbox
                                        checked={hasSchedule}
                                        onChange={setHasSchedule}
                                    >
                                        Deseja agendar emissão NF?
                                    </Checkbox>
                                </div>

                                {/* Agendamento (condicional) */}
                                {hasSchedule && (
                                    <div className="space-y-2 pt-4 border-t">
                                        <Label className="flex items-center gap-2 text-base">
                                            <Calendar className="h-4 w-4" />
                                            Data de agendamento
                                        </Label>
                                        <Input
                                            type="date"
                                            value={formData.day}
                                            onChange={(e) => handleInputChange("day", e.target.value)}
                                        />
                                    </div>
                                )}
                            </CardContent>

                            <CardFooter className="border-t pt-6">
                                <div className="flex w-full justify-between">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => navigate({ to: "/" })}
                                    >
                                        Cancelar
                                    </Button>

                                    <Button
                                        type="submit"
                                        disabled={isLoading}
                                        className="min-w-[200px] gap-2"
                                    >
                                        {isLoading ? (
                                            <>
                                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                                Visualizando...
                                            </>
                                        ) : (
                                            <>
                                                <FileText className="h-4 w-4" />
                                                Visualizar Pré-Nota
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </CardFooter>
                        </Card>
                    </div>
                </form>
            </div>
        </div>
    );
}