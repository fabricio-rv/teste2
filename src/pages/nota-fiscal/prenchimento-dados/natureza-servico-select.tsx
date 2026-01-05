import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { NaturezaServicoSelectProps } from "@/DTO/nota-fiscal/natureza-servico";

const NATUREZAS_SERVICO = [
  { label: "Tributação no município", value: "1" },
  { label: "Tributação fora do município", value: "2" },
  { label: "Isenção", value: "3" },
  { label: "Imune", value: "4" },
  { label: "Exigibilidade suspensa por decisão judicial", value: "5" },
  { label: "Exigibilidade suspensa por procedimento administrativo", value: "6" },
];

export function NaturezaServicoSelectSimple({
  value,
  onChange,
  label = "Natureza do serviço:",
  placeholder = "Selecione a natureza do serviço",
  disabled = false,
  error,
}: NaturezaServicoSelectProps) {
  return (
    <div className="space-y-2">
      <Label className="text-base">{label}</Label>

      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {NATUREZAS_SERVICO.map((natureza) => (
            <SelectItem
              key={natureza.value}
              value={natureza.value}
              className="
                                cursor-pointer
                                data-[highlighted]:bg-green-100
                                data-[highlighted]:text-green-900
                                data-[state=checked]:bg-green-200
                                data-[state=checked]:text-green-900
                                focus:bg-green-100
                            "
            >
              {natureza.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
