/**
 * Aplica máscara de telefone brasileiro: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
 */
export function maskPhoneBR(value: string): string {
  if (!value) return "";

  // Remove tudo que não for número
  const numbers = value.replace(/\D/g, "");

  // Limita a 11 dígitos (DDD + 9 dígitos)
  const limited = numbers.slice(0, 11);

  // Aplica máscara baseada no tamanho
  if (limited.length <= 10) {
    // Telefone fixo: (XX) XXXX-XXXX
    if (limited.length <= 2) {
      return limited.length > 0 ? `(${limited}` : "";
    } else if (limited.length <= 6) {
      return `(${limited.slice(0, 2)}) ${limited.slice(2)}`;
    } else {
      return `(${limited.slice(0, 2)}) ${limited.slice(2, 6)}-${limited.slice(6)}`;
    }
  } else {
    // Celular: (XX) 9XXXX-XXXX
    if (limited.length <= 2) {
      return limited.length > 0 ? `(${limited}` : "";
    } else if (limited.length <= 7) {
      return `(${limited.slice(0, 2)}) ${limited.slice(2)}`;
    } else {
      return `(${limited.slice(0, 2)}) ${limited.slice(2, 7)}-${limited.slice(7)}`;
    }
  }
}

