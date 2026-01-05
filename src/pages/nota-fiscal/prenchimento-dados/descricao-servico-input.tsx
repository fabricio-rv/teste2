import { useCallback, useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type {
  DescricaoServicoInputProps,
  UseDescricaoServicoOptions,
} from "@/DTO/nota-fiscal/descricao-servico";

export function useDescricaoServico(options: UseDescricaoServicoOptions = {}) {
  const { initialValue = "", maxLength = 250, minLength = 5, required = true } = options;

  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const validate = useCallback(
    (descricao: string): string | null => {
      if (required && !descricao.trim()) {
        return "A descrição do serviço é obrigatória";
      }

      if (descricao.trim().length < minLength) {
        return `A descrição deve ter pelo menos ${minLength} caracteres`;
      }

      if (descricao.length > maxLength) {
        return `A descrição não pode exceder ${maxLength} caracteres`;
      }

      return null;
    },
    [required, minLength, maxLength],
  );

  const onChange = useCallback(
    (newValue: string) => {
      setValue(newValue);

      if (touched) {
        setError(validate(newValue));
      }
    },
    [touched, validate],
  );

  const onBlur = useCallback(() => {
    setTouched(true);
    setError(validate(value));
  }, [value, validate]);

  const reset = useCallback(() => {
    setValue(initialValue);
    setError(null);
    setTouched(false);
  }, [initialValue]);

  const isValid = useCallback(() => {
    return validate(value) === null;
  }, [value, validate]);

  return {
    value,
    error,
    touched,
    onChange,
    onBlur,
    reset,
    validate: () => {
      const validationError = validate(value);
      setError(validationError);
      return validationError === null;
    },
    isValid: isValid(),
    setValue,
    setError,
    maxLength,
    minLength,
    required,
  };
}

export function DescricaoServicoInput({
  value,
  onChange,
  label = "Qual a descrição do serviço:",
  placeholder = "Descreva o seu serviço",
  required = false,
  disabled = false,
  error,
  maxLength = 250,
  minRows = 4,
  maxRows = 8,
  showCharacterCount = true,
  autoResize = true,
  className = "",
}: DescricaoServicoInputProps) {
  const [characterCount, setCharacterCount] = useState(value.length);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouched, setIsTouched] = useState(false);

  useEffect(() => {
    setCharacterCount(value.length);
  }, [value]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;

      if (maxLength && newValue.length > maxLength) {
        onChange(newValue.slice(0, maxLength));
      } else {
        onChange(newValue);
      }
    },
    [onChange, maxLength],
  );

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    setIsTouched(true);
  }, []);

  const isNearLimit = characterCount > maxLength * 0.8;
  const isOverLimit = characterCount > maxLength;
  const isTooShort = characterCount < 5;
  const isGoodLength = characterCount >= 5 && characterCount < 50;

  return (
    <div className={`space-y-3 ${className}`}>
      <Label className="text-base">{label}</Label>

      <div className="relative">
        <Textarea
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className={`w-full ${
            autoResize ? "resize-y" : "resize-none"
          } transition-all duration-200 ${
            isFocused ? "border-primary ring-2 ring-primary/20" : "border-input"
          } ${error ? "border-destructive" : ""}`}
          style={{
            minHeight: `${minRows * 24}px`,
            maxHeight: `${maxRows * 24}px`,
          }}
          disabled={disabled}
          required={required}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
        />

        {showCharacterCount && (
          <div
            className={`absolute bottom-2 right-2 text-xs px-2 py-1 rounded font-medium ${
              isOverLimit
                ? "bg-destructive text-destructive-foreground"
                : isNearLimit
                  ? "bg-amber-100 text-amber-900"
                  : "bg-muted/50 text-muted-foreground"
            }`}
          >
            {characterCount}/{maxLength}
          </div>
        )}
      </div>

      {isTouched && value && !error && (
        <div className="flex items-center gap-2 text-xs">
          <div
            className={`h-2 w-2 rounded-full ${
              isTooShort
                ? "bg-destructive animate-pulse"
                : isGoodLength
                  ? "bg-amber-500"
                  : "bg-green-500"
            }`}
          />
          <span
            className={
              isTooShort ? "text-destructive" : isGoodLength ? "text-amber-600" : "text-green-600"
            }
          >
            {isTooShort
              ? "Adicione mais detalhes para uma descrição mais completa"
              : isGoodLength
                ? "Descrição básica preenchida"
                : "Descrição detalhada e completa"}
          </span>
        </div>
      )}

      {error && (
        <p className="text-sm text-destructive flex items-center gap-1 animate-in fade-in">
          <span className="h-4 w-4">⚠️</span>
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export interface DescricaoServicoCompletoProps
  extends Omit<DescricaoServicoInputProps, "value" | "onChange" | "error"> {
  options?: UseDescricaoServicoOptions;
  onValidationChange?: (isValid: boolean) => void;
}

export function DescricaoServicoCompleto({
  options = {},
  onValidationChange,
  ...props
}: DescricaoServicoCompletoProps) {
  const { value, error, onChange, isValid } = useDescricaoServico(options);

  useEffect(() => {
    onValidationChange?.(isValid);
  }, [isValid, onValidationChange]);

  return (
    <DescricaoServicoInput
      value={value}
      onChange={onChange}
      error={error || undefined}
      maxLength={options.maxLength}
      required={options.required}
      {...props}
    />
  );
}
