export function maskPhoneBR(value: string): string {
  if (!value) return "";

  const numbers = value.replace(/\D/g, "");

  const limited = numbers.slice(0, 11);

  if (limited.length <= 10) {
    if (limited.length <= 2) {
      return limited.length > 0 ? `(${limited}` : "";
    } else if (limited.length <= 6) {
      return `(${limited.slice(0, 2)}) ${limited.slice(2)}`;
    } else {
      return `(${limited.slice(0, 2)}) ${limited.slice(2, 6)}-${limited.slice(6)}`;
    }
  } else {
    if (limited.length <= 2) {
      return limited.length > 0 ? `(${limited}` : "";
    } else if (limited.length <= 7) {
      return `(${limited.slice(0, 2)}) ${limited.slice(2)}`;
    } else {
      return `(${limited.slice(0, 2)}) ${limited.slice(2, 7)}-${limited.slice(7)}`;
    }
  }
}
