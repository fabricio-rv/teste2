import { createFileRoute } from "@tanstack/react-router";
import ListaClentesPage from "@/pages/clientes/ListaClientePage";

export const Route = createFileRoute("/clientes/todosClientes")({
  component: () => <ListaClentesPage />,
});
