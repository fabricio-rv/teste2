import { createFileRoute } from "@tanstack/react-router";
import DocumentationStatus from "@/pages/status/DocumentationStatus";

export const Route = createFileRoute("/status/documentacao/")({
  component: () => <DocumentationStatus />,
});
