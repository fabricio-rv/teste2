import { AlertCircle, CheckCircle, Clock, FileText, TrendingUp, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { BoletoEmitidoDTO } from "@/DTO/nota-fiscal/lista-nf";
import { cn } from "@/lib/utils";

interface HeaderListarNotaFiscalProps {
  TotalNotas: number;
  TotalNotasCanceladas: number;
  listaAgendados: BoletoEmitidoDTO[];
}

export default function HeaderListarNotaFiscal({
  TotalNotas,
  TotalNotasCanceladas,
  listaAgendados,
}: HeaderListarNotaFiscalProps) {
  const agendadosCount = listaAgendados?.length || 0;
  const notasAtivas = TotalNotas - TotalNotasCanceladas;
  const percentualCanceladas = TotalNotas > 0 ? (TotalNotasCanceladas / TotalNotas) * 100 : 0;

  const cards = [
    {
      id: 1,
      title: "Total de Notas",
      value: TotalNotas,
      icon: <FileText className="h-5 w-5" />,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
      borderColor: "border-blue-200 dark:border-blue-800",
      description: "Notas emitidas no período",
      trend: "all",
      highlight: false,
    },
    {
      id: 2,
      title: "Notas Ativas",
      value: notasAtivas,
      icon: <CheckCircle className="h-5 w-5" />,
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-900/20",
      borderColor: "border-green-200 dark:border-green-800",
      description: "Notas válidas e em circulação",
      trend: "up",
      highlight: true,
    },
    {
      id: 3,
      title: "Notas Canceladas",
      value: TotalNotasCanceladas,
      icon: <XCircle className="h-5 w-5" />,
      color: "text-red-600",
      bgColor: "bg-red-50 dark:bg-red-900/20",
      borderColor: "border-red-200 dark:border-red-800",
      description: `${percentualCanceladas.toFixed(1)}% do total`,
      trend: TotalNotasCanceladas > 0 ? "alert" : "neutral",
      highlight: false,
    },
    {
      id: 4,
      title: "Agendadas",
      value: agendadosCount,
      icon: <Clock className="h-5 w-5" />,
      color: "text-amber-600",
      bgColor: "bg-amber-50 dark:bg-amber-900/20",
      borderColor: "border-amber-200 dark:border-amber-800",
      description: "Em processamento",
      trend: agendadosCount > 0 ? "pending" : "neutral",
      highlight: false,
    },
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case "alert":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-amber-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card
          key={card.id}
          className={cn(
            "overflow-hidden border shadow-sm transition-all duration-300 hover:shadow-md",
            card.borderColor,
            card.highlight && "ring-2 ring-primary/20",
          )}
        >
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                  {card.trend !== "neutral" && getTrendIcon(card.trend)}
                </div>

                <div className="flex items-baseline gap-2">
                  <p className="text-3xl font-bold tracking-tight">{card.value}</p>
                  {card.highlight && (
                    <Badge variant="outline" className="text-xs font-normal">
                      Principal
                    </Badge>
                  )}
                </div>

                <p className="text-xs text-muted-foreground">{card.description}</p>
              </div>

              <div
                className={cn(
                  "p-3 rounded-full transition-transform duration-300 hover:scale-110",
                  card.bgColor,
                )}
              >
                <span className={card.color}>{card.icon}</span>
              </div>
            </div>

            {/* Barra de progresso para notas canceladas */}
            {card.title === "Notas Canceladas" && TotalNotas > 0 && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Taxa de cancelamento</span>
                  <span className="font-medium">{percentualCanceladas.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-500 rounded-full transition-all duration-500"
                    style={{ width: `${percentualCanceladas}%` }}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
