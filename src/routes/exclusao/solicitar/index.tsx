import { createFileRoute } from "@tanstack/react-router";
import LoginDelete from "@/pages/login-delete/Login";

export const Route = createFileRoute("/exclusao/solicitar/")({
  component: () => <LoginDelete />,
});
