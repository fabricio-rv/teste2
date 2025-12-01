import { Eye, EyeOff, Loader2 } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { type Control, useController } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { maskCnpj } from "@/utils/format/cnpj";
import { maskCpf } from "@/utils/format/cpf";
import { maskCurrency } from "@/utils/format/currency";
import { maskDate } from "@/utils/format/date";
import { maskCreditCard } from "@/utils/format/maskCreditCard";
import { maskPhoneNumber } from "@/utils/format/phone";
import { maskPis } from "@/utils/format/pis";
import { maskZipCode } from "@/utils/format/zipCode";

interface BaseInputProps {
  mask?: keyof typeof masks;
  label?: string;
  fieldName: string;
  // biome-ignore lint/suspicious/noExplicitAny: componente aceita controles de diversos formulários
  control: Control<any>;
  placeholder?: string;
  error?: string;
  defaultValue?: string;
  rightIcon?: React.ReactNode;
  secureTextEntry?: boolean;
  labelColor?: "INPUT_LABEL_WHITE" | "INPUT_LABEL_BLACK";
  iconColor?: string;
  iconName?: React.ReactNode;
  iconSize?: number;
  containerStyle?: React.CSSProperties;
  isLoading?: boolean;
  startContent?: React.ReactNode;
  multiline?: boolean;
  rows?: number;
  nativeAutoCorrect?: boolean;
  nativeAutoCapitalize?: "none" | "sentences" | "words" | "characters";
  nativeKeyboardType?: string;
}

type InputProps = BaseInputProps &
  Omit<
    React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    "autoCorrect" | "autoCapitalize" | "keyboardType" | "secureTextEntry"
  >;

const masks = {
  phone: (text: string) => maskPhoneNumber(text),
  currency: (text: string) => maskCurrency(text),
  zipCode: (text: string) => maskZipCode(text),
  cpf: (text: string) => maskCpf(text),
  cnpj: (text: string) => maskCnpj(text),
  date: (text: string) => maskDate(text),
  pis: (text: string) => maskPis(text),
  creditCard: (text: string) => maskCreditCard(text),
};

const InputComponent: React.FC<InputProps> = ({
  label,
  fieldName,
  isLoading = false,
  mask,
  labelColor = "INPUT_LABEL_WHITE",
  iconName,
  iconSize = 20,
  control,
  rightIcon,
  secureTextEntry = false,
  containerStyle,
  placeholder,
  onChange,
  error,
  iconColor,
  defaultValue = "",
  startContent,
  type = "text",
  multiline = false,
  rows = 4,
  nativeAutoCorrect,
  nativeAutoCapitalize,
  nativeKeyboardType,
  className,
  ...rest
}) => {
  const [secure, setSecure] = useState(secureTextEntry);

  // biome-ignore lint/suspicious/noExplicitAny: compatibilidade com diferentes tipos de formulário
  const { field } = useController<any>({
    control,
    defaultValue,
    // biome-ignore lint/suspicious/noExplicitAny: nome genérico vindo das props
    name: fieldName as any,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;

    if (mask && masks[mask]) {
      value = masks[mask](value);
    }

    field.onChange(value);
    onChange?.(e);
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let value = e.target.value;

    if (mask && masks[mask]) {
      value = masks[mask](value);
    }

    field.onChange(value);
    onChange?.(e);
  };

  const handleToggleSecure = () => {
    setSecure(!secure);
  };

  const inputType = secureTextEntry ? (secure ? "password" : "text") : type;

  const renderRightContent = () => {
    if (isLoading) {
      return (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
        </div>
      );
    }

    if (secureTextEntry) {
      return (
        <button
          type="button"
          onClick={handleToggleSecure}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          {secure ? <EyeOff size={iconSize} /> : <Eye size={iconSize} />}
        </button>
      );
    }

    if (rightIcon) {
      return <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightIcon}</div>;
    }

    return null;
  };

  const renderLeftContent = () => {
    if (startContent) {
      return <div className="absolute left-3 top-1/2 -translate-y-1/2">{startContent}</div>;
    }
    if (iconName) {
      return (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          {iconName}
        </div>
      );
    }
    return null;
  };

  const hasLeftContent = !!startContent || !!iconName;

  return (
    <div className={cn("w-full space-y-2", className)} style={containerStyle}>
      {label && (
        <Label
          className={cn(
            labelColor === "INPUT_LABEL_WHITE" ? "text-foreground" : "text-foreground", // Adjust based on theme
          )}
        >
          {label}
        </Label>
      )}

      <div className="relative">
        {renderLeftContent()}

        {multiline ? (
          <Textarea
            {...field}
            value={field.value ?? ""}
            onChange={handleTextareaChange}
            placeholder={placeholder}
            rows={rows}
            className={cn(
              hasLeftContent && "pl-10",
              error && "border-destructive focus-visible:ring-destructive",
            )}
            {...rest}
          />
        ) : (
          <Input
            {...field}
            value={field.value ?? ""}
            type={inputType}
            onChange={handleInputChange}
            placeholder={placeholder}
            className={cn(
              hasLeftContent && "pl-10",
              (secureTextEntry || rightIcon || isLoading) && "pr-10",
              error && "border-destructive focus-visible:ring-destructive",
            )}
            {...rest}
          />
        )}

        {renderRightContent()}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
};

export default InputComponent;
