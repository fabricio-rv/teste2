import { createFileRoute } from "@tanstack/react-router";
import ListNFPage from "@/pages/consulta-nf-boleto/Consulta-nf-boleto";

export const Route = createFileRoute("/consulta-nf-boleto/")({
  component: () => <ListNFPage />,
});
