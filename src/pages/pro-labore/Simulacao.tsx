import { Calculator } from "lucide-react";
import { useEffect, useState } from "react";
import { Header } from "@/components/pro-labore/documentos/Header";
import { useDocumentosModal } from "@/components/pro-labore/documentos/useDocuementosModal";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import AlertBox from "@/utils/alertBox";

export type DocumentoType = "envelope" | "relacao" | "relatorio";

type SimulacaoSocio = {
  id: number;
  nome: string;
  valorBruto: number;
  inss: number;
  ir: number;
  liquido: number;
};

export function SimulacaoPage() {
  const { error, socios } = useDocumentosModal();

  const [simulacoes, setSimulacoes] = useState<SimulacaoSocio[]>([]);

  const calcularINSS = (valor: number): number => {
    const teto = 8475.55;
    let inss = 0;

    if (valor <= 1621.0) inss = valor * 0.075;
    else if (valor <= 2902.84) inss = 1621.0 * 0.075 + (valor - 1621.0) * 0.09;
    else if (valor <= 4354.27)
      inss = 1621.0 * 0.075 + (2902.84 - 1621.0) * 0.09 + (valor - 2902.84) * 0.12;
    else if (valor <= teto)
      inss =
        1621.0 * 0.075 +
        (2902.84 - 1621.0) * 0.09 +
        (4354.27 - 2902.84) * 0.12 +
        (valor - 4354.27) * 0.14;
    else
      inss =
        1621.0 * 0.075 +
        (2902.84 - 1621.0) * 0.09 +
        (4354.27 - 2902.84) * 0.12 +
        (teto - 4354.27) * 0.14;

    return Math.round(inss * 100) / 100;
  };

  const calcularIRRF = (valor: number, inss: number): number => {
    const baseCalculo = valor - inss;

    if (valor <= 5000) {
      return 0;
    }

    let impostoTabela = 0;
    if (baseCalculo <= 2428.8) {
      impostoTabela = 0;
    } else if (baseCalculo <= 2826.65) {
      impostoTabela = baseCalculo * 0.075 - 182.16;
    } else if (baseCalculo <= 3751.05) {
      impostoTabela = baseCalculo * 0.15 - 394.16;
    } else if (baseCalculo <= 4664.68) {
      impostoTabela = baseCalculo * 0.225 - 675.49;
    } else {
      impostoTabela = baseCalculo * 0.275 - 908.73;
    }

    impostoTabela = Math.max(0, impostoTabela);

    if (valor <= 7350) {
      const redutor = 978.62 - 0.133145 * valor;
      const impostoComReducao = impostoTabela - redutor;
      return Math.max(0, Math.round(impostoComReducao * 100) / 100);
    }

    return Math.round(impostoTabela * 100) / 100;
  };

  const formatarReal = (valor: number): string => {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional one-time load
  useEffect(() => {
    if (socios && socios.length > 0) {
      const novasSimulacoes: SimulacaoSocio[] = socios.map((socio) => {
        const valorBruto = socio.salario;
        const inss = calcularINSS(valorBruto);
        const ir = calcularIRRF(valorBruto, inss);
        const liquido = valorBruto - inss - ir;

        return {
          id: socio.id,
          nome: socio.nome,
          valorBruto,
          inss,
          ir,
          liquido,
        };
      });
      setSimulacoes(novasSimulacoes);
    }
  }, [socios]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <Header />

        <div className="bg-card rounded-xl border shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 border-b">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/20">
                <Calculator className="h-10 w-10 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Simulação</h1>
                <p className="text-muted-foreground mt-1">Visualize a simulação de cada socio</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            {error && <AlertBox type="warning" message={`${error}`} />}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                {simulacoes.length > 0 && (
                  <div>
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {simulacoes.map((simulacao) => (
                          <Card
                            key={simulacao.id}
                            className="overflow-hidden hover:shadow-md transition-shadow duration-300"
                          >
                            <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 to-transparent">
                              <div className="flex items-center justify-between">
                                <CardTitle className="text-lg font-semibold truncate">
                                  {simulacao.nome}
                                </CardTitle>
                                <Badge variant="outline">Sócio</Badge>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-6">
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="bg-muted/30 p-3 rounded-lg">
                                    <div className="text-xs text-muted-foreground">Bruto</div>
                                    <div className="font-semibold">
                                      {formatarReal(simulacao.valorBruto)}
                                    </div>
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <div className="flex justify-between items-center">
                                    <span className="text-sm">INSS</span>
                                    <span className="font-medium text-destructive">
                                      - {formatarReal(simulacao.inss)}
                                    </span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span className="text-sm">IRRF</span>
                                    <span className="font-medium text-destructive">
                                      - {formatarReal(simulacao.ir)}
                                    </span>
                                  </div>
                                </div>

                                <Separator />
                                <div className="bg-muted/30 p-3 rounded-lg">
                                  <div className="text-xs text-muted-foreground">Líquido</div>
                                  <div className="font-semibold text-green-600">
                                    {formatarReal(simulacao.liquido)}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </CardContent>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
