import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ✅ Removida interface vazia - use apenas o tipo diretamente
export function Sidebar({ className }: { className?: string }) {
  const { location } = useRouterState();
  const pathname = location.pathname;

  const routes = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      active: pathname === "/dashboard",
    },
    {
      href: "/register",
      label: "Cadastro",
      icon: UserPlus,
      active: pathname === "/register",
    },
    {
      href: "/users",
      label: "Usuários",
      icon: Users,
      active: pathname === "/users",
    },
  ];

  return (
    <div className={cn("pb-12", className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">ATSD</h2>
          <div className="space-y-1">
            {routes.map((route) => (
              <Button
                key={route.href}
                variant={route.active ? "secondary" : "ghost"}
                className="w-full justify-start"
                asChild
              >
                <Link to={route.href}>
                  <route.icon className="mr-2 h-4 w-4" />
                  {route.label}
                </Link>
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
