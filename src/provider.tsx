import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "@/components/ui/sonner";
import { queryClient } from "./lib/react-query";

export default function Providers({ children }: { children: React.ReactNode }) {
  
  return (
    <>
      <Toaster position="top-right" richColors />

      <QueryClientProvider client={queryClient}>
        {children}

        {import.meta.env.DEV && (
          <ReactQueryDevtools
            initialIsOpen={false}
            position="bottom"
          />
        )}
      </QueryClientProvider>
    </>
  );
}
