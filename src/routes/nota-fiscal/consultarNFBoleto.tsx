import { createFileRoute } from "@tanstack/react-router";
import ListNFPage from "@/pages/nota-fiscal/consulta-nf-boleto/Consulta-nf-boleto";

export const Route = createFileRoute("/nota-fiscal/consultarNFBoleto")({
  component: () => <ListNFPage />,
});
