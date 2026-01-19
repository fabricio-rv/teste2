import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "xs" | "sm" | "default" | "lg" | "xl";
  variant?: "default" | "primary" | "secondary" | "success" | "destructive";
  className?: string;
  text?: string;
  fullScreen?: boolean;
  overlay?: boolean;
}

export default function LoadingSpinner({
  size = "default",
  variant = "default",
  className,
  text,
  fullScreen = false,
  overlay = false,
}: LoadingSpinnerProps) {
  const sizeClasses = {
    xs: "h-3 w-3",
    sm: "h-4 w-4",
    default: "h-6 w-6",
    lg: "h-8 w-8",
    xl: "h-12 w-12",
  };

  const variantClasses = {
    default: "text-foreground",
    primary: "text-primary",
    secondary: "text-secondary",
    success: "text-green-600 dark:text-green-400",
    destructive: "text-destructive",
  };

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-4">
          <Loader2
            className={cn("animate-spin", sizeClasses[size], variantClasses[variant], className)}
          />
          {text && (
            <p className="text-sm font-medium text-muted-foreground animate-pulse">{text}</p>
          )}
        </div>
      </div>
    );
  }

  if (overlay) {
    return (
      <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-background/50 backdrop-blur-[1px]">
        <div className="flex flex-col items-center gap-2">
          <Loader2
            className={cn("animate-spin", sizeClasses[size], variantClasses[variant], className)}
          />
          {text && <p className="text-xs font-medium text-muted-foreground">{text}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2">
      <Loader2
        className={cn("animate-spin", sizeClasses[size], variantClasses[variant], className)}
      />
      {text && <span className="text-sm font-medium text-muted-foreground">{text}</span>}
    </div>
  );
}
