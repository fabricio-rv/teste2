import { createFileRoute } from "@tanstack/react-router";
import SubscriptionCancelledStatus from "@/pages/meu-plano/SubscriptionCancelledStatus";

export const Route = createFileRoute("/plano/reativar-plano/")({
  component: () => <SubscriptionCancelledStatus />,
});
