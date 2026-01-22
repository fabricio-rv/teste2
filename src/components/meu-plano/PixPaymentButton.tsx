import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PixPaymentButtonProps {
  onClick: () => Promise<void>;
  isLoading?: boolean;
  disabled?: boolean;
  amount: number;
  className?: string;
  size?: "default" | "sm" | "lg" | "xl";
}

export function PixPaymentButton({
  onClick,
  isLoading = false,
  disabled = false,
  amount,
  className,
  size = "lg",
}: PixPaymentButtonProps) {
  const sizeClasses = {
    default: "h-10 px-4 py-2",
    sm: "h-9 px-3",
    lg: "h-12 px-8",
    xl: "h-14 px-10 text-lg",
  };

  return (
    <Button
      onClick={onClick}
      disabled={disabled || isLoading}
      className={cn(
        "relative overflow-hidden transition-all duration-300 group",
        "bg-gradient-to-r from-green-600 via-emerald-600 to-green-700",
        "hover:from-green-700 hover:via-emerald-700 hover:to-green-800",
        "shadow-lg hover:shadow-xl active:shadow-md",
        "border-0 text-white font-semibold",
        sizeClasses[size],
        className,
      )}
    >
      <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <div className="relative flex items-center justify-center gap-3 w-full">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-6 h-6 border-2 border-white rounded flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-sm"></div>
            </div>
            <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-yellow-300 animate-pulse" />
          </div>
          <span>Pagar com PIX</span>
        </div>
        <Badge variant="outline" className="ml-2 bg-white/20 text-white border-white/40 font-bold">
          R$ {amount.toFixed(2)}
        </Badge>
      </div>
    </Button>
  );
}
