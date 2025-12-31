import { createFileRoute } from "@tanstack/react-router";
import PaymentPendingStatus from "@/pages/status/PaymentPendingStatus";

export const Route = createFileRoute("/status/pagamento-pendente/")({
  component: () => <PaymentPendingStatus />,
});
