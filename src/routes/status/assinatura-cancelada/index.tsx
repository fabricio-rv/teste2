import SubscriptionCancelledStatus from "@/pages/meu-plano/SubscriptionCancelledStatus";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/status/assinatura-cancelada/")({
  component: () => <SubscriptionCancelledStatus />,
});
