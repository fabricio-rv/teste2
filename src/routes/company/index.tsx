import { createFileRoute } from "@tanstack/react-router";
import CompanyFlow from "@/pages/company/CompanyFlow";

export const Route = createFileRoute("/company/")({
  component: () => <CompanyFlow />,
});
