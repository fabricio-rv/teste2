import { createFileRoute } from "@tanstack/react-router";
import CadastroClientePFPage from "@/pages/clientes/Cadastro";

export const Route = createFileRoute("/clientes/cadastroPFPJ")({
  component: CadastroClientePFPage,
});
