import { createFileRoute } from "@tanstack/react-router";
import { ProLaborePage } from "@/pages/pro-labore/ProLaborePage";

export const Route = createFileRoute("/pro-labore/inicial")({
  component: () => <ProLaborePage />,
});
