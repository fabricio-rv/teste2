import { Toaster } from 'react-hot-toast';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/react-query';

export default function Providers({ children }: { children: React.ReactNode }) {


  return (
    <>
      <Toaster 
        position="top-right" 
        toastOptions={{ 
          duration: 5000, 
          removeDelay: 1000 
        }} 
      />
      <QueryClientProvider client={queryClient}>
       
          {children}
       
      </QueryClientProvider>
    </>
  );

  return <>{children}</>;
}
