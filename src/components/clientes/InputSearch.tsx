import { Search } from "lucide-react";
import type { ChangeEvent } from "react";
import { Input } from "../ui/input";

interface InputSearchProps {
  onChangeText: (text: string) => void;
  placeholder?: string;
  value?: string;
}

export default function InputSearch({
  onChangeText,
  placeholder = "Buscar...",
  value = "",
}: InputSearchProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChangeText(e.target.value);
  };

  return (
    <div className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        className="pl-10 w-full"
      />
    </div>
  );
}
