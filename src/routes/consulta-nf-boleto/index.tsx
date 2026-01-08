
import { createFileRoute } from "@tanstack/react-router";
import Consulta from "@/pages/consulta-nf-boleto/Consulta-nf-boleto";

export const Route = createFileRoute("/consulta-nf-boleto/")({
  component: () => <Consulta />,
});

