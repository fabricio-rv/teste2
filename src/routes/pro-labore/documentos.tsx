import { createFileRoute } from "@tanstack/react-router";
import { DocumentosPage } from "@/pages/pro-labore/Documentos";

export const Route = createFileRoute("/pro-labore/documentos")({
  component: () => <DocumentosPage />,
});
