import { createFileRoute, Outlet } from "@tanstack/react-router";
import AppLayout from "@/components/layout/AppLayout";

export const Route = createFileRoute("/app/_layout")({
  component: () => (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ),
});
