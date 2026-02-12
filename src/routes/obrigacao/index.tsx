import { createFileRoute } from "@tanstack/react-router";
import { ObrigacaoPage } from "@/pages/obrigacoes/obrigacaoPage";

export const Route = createFileRoute("/obrigacao/")({
  component: () => <ObrigacaoPage />,
});
