import { createFileRoute } from "@tanstack/react-router";
import SocietarioPage from "@/pages/societario/SocietarioPage";

export const Route = createFileRoute("/societario/geral")({
  component: () => <SocietarioPage />,
});
