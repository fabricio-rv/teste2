import { createFileRoute } from "@tanstack/react-router";
import ImpostosPage from "@/pages/imposto/Imposto";

export const Route = createFileRoute("/impostos/")({
  component: () => <ImpostosPage />,
});
