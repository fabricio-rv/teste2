export interface NaturezaServicoItem {
  value: number;
  label: string;
}

export interface NaturezaServicoSelectProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  showSearch?: boolean;
}
