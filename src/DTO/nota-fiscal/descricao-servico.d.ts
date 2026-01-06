export interface DescricaoServicoInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  maxLength?: number;
  minRows?: number;
  maxRows?: number;
  showCharacterCount?: boolean;
  autoResize?: boolean;
  showSugestoes?: boolean;
  showDicas?: boolean;
  className?: string;
}

export interface UseDescricaoServicoOptions {
  initialValue?: string;
  maxLength?: number;
  minLength?: number;
  required?: boolean;
}
