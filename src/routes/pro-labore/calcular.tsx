import { createFileRoute } from "@tanstack/react-router";
import { CalcularPage } from "@/pages/pro-labore/CalcularPage";

export const Route = createFileRoute("/pro-labore/calcular")({
  component: () => <CalcularPage />,
});
