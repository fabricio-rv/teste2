import { type Control, Controller, type FieldErrors } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Checkbox from "@/utils/checkbox";
import * as U from "@/utils/consts";
import type { ColaboradorFormData, ProlaboreFormData } from "./prolabore-schema";

interface DadosTrabalhistasProps {
  control: Control<{
    quantidadeDeColaboradores: number;
    socios: ColaboradorFormData[];
  }>;
  socioIndex: number;
  errors: FieldErrors<ProlaboreFormData>;
  formatCurrency: (value: string) => string;
}

export function DadosTrabalhistas({ control, socioIndex, errors }: DadosTrabalhistasProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Controller
        control={control}
        name={`socios.${socioIndex}.optanteFGTS`}
        render={({ field }) => (
          <div className="flex items-center space-x-2">
            <Checkbox
              checked={field.value === 1}
              onChange={(checked) => field.onChange(checked ? 1 : 2)}
            >
              <Label htmlFor={`optanteFGTS-${socioIndex}`}>Optante do FGTS?</Label>
            </Checkbox>
          </div>
        )}
      />

      <div className="space-y-2">
        <Label htmlFor={`tipoContrato-${socioIndex}`}>Tipo de Contrato</Label>
        <Controller
          control={control}
          name={`socios.${socioIndex}.tipoContrato`}
          render={({ field }) => (
            <Select
              value={field.value?.toString()}
              onValueChange={(value) => field.onChange(parseInt(value, 10))}
            >
              <SelectTrigger id={`tipoContrato-${socioIndex}`}>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {U.categoriasTrabalhadores.map((item) => (
                  <SelectItem
                    key={item.value}
                    value={item.value.toString()}
                    className="hover:bg-green-100 focus:bg-green-100"
                  >
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.socios?.[socioIndex]?.tipoContrato && (
          <p className="text-sm text-destructive">
            {errors.socios[socioIndex]?.tipoContrato?.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`tipoVinculo-${socioIndex}`}>Tipo de Vínculo</Label>
        <Controller
          control={control}
          name={`socios.${socioIndex}.tipoVinculo`}
          render={({ field }) => (
            <Select
              value={field.value?.toString()}
              onValueChange={(value) => field.onChange(parseInt(value, 10))}
            >
              <SelectTrigger id={`tipoVinculo-${socioIndex}`}>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {U.vinculosEmpregaticios.map((item) => (
                  <SelectItem
                    key={item.value}
                    value={item.value.toString()}
                    className="hover:bg-green-100 focus:bg-green-100"
                  >
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.socios?.[socioIndex]?.tipoVinculo && (
          <p className="text-sm text-destructive">
            {errors.socios[socioIndex]?.tipoVinculo?.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`categoriaContrato-${socioIndex}`}>Categoria de Contrato</Label>
        <Controller
          control={control}
          name={`socios.${socioIndex}.categoriaContrato`}
          render={({ field }) => (
            <Select
              value={field.value?.toString()}
              onValueChange={(value) => field.onChange(parseInt(value, 10))}
            >
              <SelectTrigger id={`categoriaContrato-${socioIndex}`}>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {U.categoriasTrabalhadores.map((item) => (
                  <SelectItem
                    key={item.value}
                    value={item.value.toString()}
                    className="hover:bg-green-100 focus:bg-green-100"
                  >
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.socios?.[socioIndex]?.categoriaContrato && (
          <p className="text-sm text-destructive">
            {errors.socios[socioIndex]?.categoriaContrato?.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`categoriaESocial-${socioIndex}`}>Categoria eSocial</Label>
        <Controller
          control={control}
          name={`socios.${socioIndex}.categoriaESocial`}
          render={({ field }) => (
            <Select
              value={field.value?.toString()}
              onValueChange={(value) => field.onChange(parseInt(value, 10))}
            >
              <SelectTrigger id={`categoriaESocial-${socioIndex}`}>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {U.categoriasESocial.map((item) => (
                  <SelectItem
                    key={item.value}
                    value={item.value.toString()}
                    className="hover:bg-green-100 focus:bg-green-100"
                  >
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.socios?.[socioIndex]?.categoriaESocial && (
          <p className="text-sm text-destructive">
            {errors.socios[socioIndex]?.categoriaESocial?.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`tipoSalario-${socioIndex}`}>Tipo de Salário</Label>
        <Controller
          control={control}
          name={`socios.${socioIndex}.tipoSalario`}
          render={({ field }) => (
            <Select
              value={field.value?.toString()}
              onValueChange={(value) => field.onChange(parseInt(value, 10))}
            >
              <SelectTrigger id={`tipoSalario-${socioIndex}`}>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {U.tipoDeSalario.map((item) => (
                  <SelectItem
                    key={item.value}
                    value={item.value.toString()}
                    className="hover:bg-green-100 focus:bg-green-100"
                  >
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.socios?.[socioIndex]?.tipoSalario && (
          <p className="text-sm text-destructive">
            {errors.socios[socioIndex]?.tipoSalario?.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`salario-${socioIndex}`}>Salário (R$)</Label>
        <Controller
          control={control}
          name={`socios.${socioIndex}.salario`}
          render={({ field }) => {
            const formatToBRL = (value: number) => {
              return new Intl.NumberFormat("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }).format(value);
            };

            const parseFromBRL = (formattedValue: string) => {
              const cleaned = formattedValue
                .replace(/\./g, "")
                .replace(",", ".")
                .replace(/[^\d.-]/g, "");

              return parseFloat(cleaned) || 0;
            };

            return (
              <Input
                id={`salario-${socioIndex}`}
                placeholder="0,00"
                value={formatToBRL(field.value || 0)}
                onChange={(e) => {
                  const cursorPosition = e.target.selectionStart;
                  const rawValue = e.target.value;

                  const cleanedValue = rawValue.replace(/[^\d,]/g, "");

                  if (!cleanedValue) {
                    field.onChange(0);
                    return;
                  }

                  const numericValue = parseFromBRL(cleanedValue);

                  if (!Number.isNaN(numericValue)) {
                    field.onChange(numericValue);
                  }

                  setTimeout(() => {
                    if (e.target.selectionStart !== cursorPosition) {
                      e.target.setSelectionRange(cursorPosition, cursorPosition);
                    }
                  }, 0);
                }}
                onFocus={(e) => {
                  if (field.value === 0) {
                    e.target.value = "";
                  }
                }}
                onBlur={(e) => {
                  if (!e.target.value.trim()) {
                    field.onChange(0);
                  }
                }}
              />
            );
          }}
        />
        {errors.socios?.[socioIndex]?.salario && (
          <p className="text-sm text-destructive">{errors.socios[socioIndex]?.salario?.message}</p>
        )}
      </div>
    </div>
  );
}
