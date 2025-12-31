import { createFileRoute } from "@tanstack/react-router";
import FormularioExclusao from "@/pages/formulario-delete/Formulario";

export const Route = createFileRoute("/exclusao/formulario/")({
  component: () => <FormularioExclusao />,
});
