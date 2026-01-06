export interface ValorTotalInputProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  required?: boolean;
  error?: string;
}

export interface UseValorTotalOptions {
  initialValue?: number;
  required?: boolean;
}
