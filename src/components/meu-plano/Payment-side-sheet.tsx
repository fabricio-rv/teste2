import { X } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";

interface PaymentSideSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  description?: string;
  side?: "left" | "right";
  size?: "sm" | "md" | "lg" | "xl" | "full";
}

export function PaymentSideSheet({
  isOpen,
  onClose,
  children,
  title,
  description,
  side = "right",
  size = "xl",
}: PaymentSideSheetProps) {
  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-4xl",
    full: "max-w-full",
  };

  const positionClasses = side === "right" ? "right-0" : "left-0";

  const translateClasses =
    side === "right"
      ? isOpen
        ? "translate-x-0"
        : "translate-x-full"
      : isOpen
        ? "translate-x-0"
        : "-translate-x-full";

  return (
    <>
      {isOpen && (
        <div
          role="presentation"
          aria-hidden={!isOpen}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              onClose();
            }
          }}
        />
      )}

      <div
        className={cn(
          `fixed top-0 z-50 h-full ${positionClasses} ${sizeClasses[size]} w-full border-l bg-background shadow-lg transition-transform duration-300 ease-in-out`,
          translateClasses,
        )}
      >
        <div className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur-sm">
          <div className="flex items-center justify-between p-6">
            <div className="space-y-1">
              {title && <h2 className="text-lg font-semibold">{title}</h2>}
              {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 hover:bg-muted transition-colors"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Fechar</span>
            </button>
          </div>
        </div>

        <div className="h-[calc(100vh-73px)] overflow-hidden">{children}</div>
      </div>
    </>
  );
}
