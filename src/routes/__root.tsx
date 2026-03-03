import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { createRootRoute, Outlet, redirect } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { queryClient } from "@/lib/react-query";
import { useSessionStore } from "@/store/session";

const PUBLIC_ROUTES = ["/auth/login", "/auth/register", "/auth/primeiro-acesso"];

export const Route = createRootRoute({
  beforeLoad: async ({ location }) => {
    const pathname = location.pathname;

    if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
      return;
    }

    const token = localStorage.getItem("token") || useSessionStore.getState().token;

    // 👇 COMENTAMOS ESTA PARTE PARA VOCÊ NÃO CAIR NO LOGIN:
    // if (!token) {
    //   throw redirect({
    //     to: "/auth/login",
    //     search: {
    //       redirect: pathname,
    //     },
    //   });
    // }
  },

  component: RootComponent,
});

function RootComponent() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <QueryClientProvider client={queryClient}>
        <Outlet />
        <Toaster position="top-right" richColors />
        {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} position="bottom" />}
      </QueryClientProvider>
    </ThemeProvider>
  );
}