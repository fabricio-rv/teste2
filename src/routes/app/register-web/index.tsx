import { createFileRoute } from "@tanstack/react-router";
import RegisterWeb from "@/pages/registerWeb/RegisterWeb";

export const Route = createFileRoute("/app/register-web/")({
  component: () => <RegisterWeb />,
});
