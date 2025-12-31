import { createFileRoute } from "@tanstack/react-router";
import FirstAccess from "@/pages/first-access/FirstAccess";

export const Route = createFileRoute("/auth/primeiro-acesso/")({
  component: () => <FirstAccess />,
});
