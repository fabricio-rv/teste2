import { createFileRoute } from "@tanstack/react-router";
import EmitirNotaFiscal from "@/pages/nota-fiscal/emitir/emitir";

export const Route = createFileRoute("/nota-fiscal/emitir")({
  component: () => <EmitirNotaFiscal />,
});
