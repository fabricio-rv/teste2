
import EmitirNotaFiscal from "@/pages/nota-fiscal/emitir";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/nota-fiscal/emitir")({
  component: () => <EmitirNotaFiscal />,
});

