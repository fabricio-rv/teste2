import { createFileRoute } from "@tanstack/react-router";
import { AllNFPage } from "@/pages/nota-fiscal/allNF";

export const Route = createFileRoute("/nota-fiscal/allNF")({
  component: () => <AllNFPage />,
});
