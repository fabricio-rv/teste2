import { LucideIcon } from "lucide-react";
import { Button, ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ActionButtonProps extends Omit<ButtonProps, "children"> {
    icon: LucideIcon;
    title: string;
    description: string;
}

export function ActionButton({
    icon: Icon,
    title,
    description,
    className,
    variant = "outline",
    size = "lg",
    ...props
}: ActionButtonProps) {
    return (
        <Button
            variant={variant}
            size={size}
            className={cn(
                "gap-3 px-6 py-6 h-auto justify-start",
                variant === "outline" && "bg-white hover:bg-gray-50",
                className
            )}
            {...props}
        >
            <Icon className="h-6 w-6 flex-shrink-0" />
            <div className="text-left">
                <div className="font-semibold text-lg">{title}</div>
                <div className="text-sm font-normal opacity-90">{description}</div>
            </div>
        </Button>
    );
}