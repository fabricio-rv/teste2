import { createFileRoute } from "@tanstack/react-router";
import RegistrarSociosPage from "@/pages/pro-labore/RegistrarSocio";

export const Route = createFileRoute("/pro-labore/registrar-socio")({
  component: () => <RegistrarSociosPage />,
});
