import { createFileRoute } from "@tanstack/react-router";
import SupportPage from "@/pages/suporte/SupportPage";

export const Route = createFileRoute("/suporte/")({
  component: () => <SupportPage />,
});
