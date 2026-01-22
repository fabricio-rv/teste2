import { createFileRoute } from "@tanstack/react-router";
import ClientePJDetailsPage from "@/pages/clientes/ClientePJ";

export const Route = createFileRoute("/clientes/clientePJ")({
  component: ClientePJDetailsPage,
});
