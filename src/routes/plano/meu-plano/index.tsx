import { createFileRoute } from "@tanstack/react-router";
import SubscriptionPlanScreenWeb from "@/pages/meu-plano/PlanDetailsPage";

export const Route = createFileRoute("/plano/meu-plano/")({
  component: () => <SubscriptionPlanScreenWeb />,
});
