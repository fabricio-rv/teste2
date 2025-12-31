import { createFileRoute } from "@tanstack/react-router";
import SubscriptionPlan from "@/pages/plan/SubscriptionPlan";

export const Route = createFileRoute("/app/meu-plano/")({
  component: () => <SubscriptionPlan />,
});
