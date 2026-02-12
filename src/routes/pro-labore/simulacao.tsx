import { createFileRoute } from "@tanstack/react-router";
import { SimulacaoPage } from "@/pages/pro-labore/Simulacao";

export const Route = createFileRoute("/pro-labore/simulacao")({
  component: () => <SimulacaoPage />,
});
