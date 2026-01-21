import { createFileRoute } from "@tanstack/react-router";
import ClientePFDetailsPage from "@/pages/clientes/ClientePF";

export const Route = createFileRoute("/clientes/clientePF")({
  component: ClientePFDetailsPage,
});
