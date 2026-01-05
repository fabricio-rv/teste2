import { DollarSign } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UseValorTotalOptions, ValorTotalInputProps } from "@/DTO/nota-fiscal/valor";

export function useValorTotal(options: UseValorTotalOptions = {}) {
  const { initialValue = 0, required = true } = options;

  const [value, setValue] = useState<number>(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const validate = useCallback(
    (val: number): string | null => {
      if (required && val === 0) return "O valor total é obrigatório";
      return null;
    },
    [required],
  );

  const onChange = useCallback(
    (val: number) => {
      setValue(val);
      if (touched) setError(validate(val));
    },
    [touched, validate],
  );

  const onBlur = useCallback(() => {
    setTouched(true);
    setError(validate(value));
  }, [value, validate]);

  return {
    value,
    error,
    onChange,
    onBlur,
    isValid: validate(value) === null,
  };
}

export function ValorTotalInput({
  value,
  onChange,
  label = "Valor total",
  error,
}: ValorTotalInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [rawValue, setRawValue] = useState("");

  useEffect(() => {
    if (value > 0) {
      setRawValue(String(Math.round(value * 100)));
    } else {
      setRawValue("");
    }
  }, [value]);

  const formatCurrency = (centavos: string) => {
    const num = Number(centavos) / 100;
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(num);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "");

    setRawValue(digits);

    const numericValue = Number(digits) / 100;
    onChange(numericValue);
  };

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2">
        <DollarSign className="h-4 w-4" />
        {label}
      </Label>

      <Input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        value={rawValue ? formatCurrency(rawValue) : ""}
        onChange={handleChange}
        className={`text-right font-semibold ${error ? "border-destructive" : ""}`}
        placeholder="R$ 0,00"
      />

      {error && <p className="text-sm text-destructive flex items-center gap-1">⚠️ {error}</p>}
    </div>
  );
}

export function ValorTotalCompleto() {
  const { value, error, onChange } = useValorTotal();

  return <ValorTotalInput value={value} onChange={onChange} error={error || undefined} required />;
}
