export function unmaskCep(cep: string | null | undefined): string {
  if (!cep) return "";
  return cep.replace(/\D/g, "");
}

export function maskCep(cep: string | null | undefined): string {
  const numbers = unmaskCep(cep);

  if (numbers.length <= 5) {
    return numbers;
  }

  return `${numbers.slice(0, 5)}-${numbers.slice(5, 8)}`;
}

export function isValidCep(cep: string | null | undefined): boolean {
  const unmasked = unmaskCep(cep);
  return unmasked.length === 8;
}
