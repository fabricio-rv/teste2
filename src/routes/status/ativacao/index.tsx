import { createFileRoute } from "@tanstack/react-router";
import ActivationPendingStatus from "@/pages/status/ActivationPendingStatus";

export const Route = createFileRoute("/status/ativacao/")({
  component: () => <ActivationPendingStatus />,
});
