import { Loader2 } from "lucide-react";
import type React from "react";
import { AiOutlineUser } from "react-icons/ai";
import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  title: string;
  onPress?: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  style?: React.CSSProperties;
  icon?: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive" | "link";
  iconName?: string;
  className?: string;
}

type ShadcnVariant = "default" | "secondary" | "destructive" | "outline" | "ghost" | "link";

const iconMap: { [key: string]: React.ReactNode } = {
  user: <AiOutlineUser size={20} />,
};

export function ButtonPersonalizado({
  title,
  onPress,
  isLoading = false,
  disabled = false,
  iconName,
  icon,
  variant = "primary",
  style,
  type = "button",
  className,
  ...rest
}: ButtonProps) {
  const mapVariant = (v: NonNullable<ButtonProps["variant"]>): ShadcnVariant => {
    switch (v) {
      case "primary":
        return "default";
      case "secondary":
        return "secondary";
      case "outline":
        return "outline";
      case "ghost":
        return "ghost";
      case "destructive":
        return "destructive";
      case "link":
        return "link";
      default:
        return "default";
    }
  };

  const renderIcon = () => {
    if (isLoading) return <Loader2 className="mr-2 h-4 w-4 animate-spin" />;
    if (icon) return <span className="mr-2">{icon}</span>;
    if (iconName && iconMap[iconName]) return <span className="mr-2">{iconMap[iconName]}</span>;
    return null;
  };

  return (
    <Button
      type={type}
      disabled={disabled || isLoading}
      onClick={onPress}
      variant={mapVariant(variant)}
      className={cn("w-full", className)}
      style={style}
      {...rest}
    >
      {renderIcon()}
      {title}
    </Button>
  );
}
