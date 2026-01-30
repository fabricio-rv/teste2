import { createFileRoute } from "@tanstack/react-router";
import AlterarDadosSocioPage from "@/pages/pro-labore/AlterarDadosSocio";

export const Route = createFileRoute("/pro-labore/alterar-dados-socio")({
  component: () => <AlterarDadosSocioPage />,
});
