// utils/formatPhone.ts
export function formatPhone(phone: string): string {
  if (!phone) return "";

  // Remove tudo que não é número
  const cleanPhone = phone.replace(/\D/g, "");

  // Se for celular (11 dígitos com DDD)
  if (cleanPhone.length === 11) {
    return cleanPhone.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  }

  // Se for celular internacional (13 dígitos - 55 DDD 9xxxx-xxxx)
  if (cleanPhone.length === 13) {
    return cleanPhone.replace(/(\d{2})(\d{2})(\d{5})(\d{4})/, "+$1 ($2) $3-$4");
  }

  // Se for fixo (10 dígitos com DDD)
  if (cleanPhone.length === 10) {
    return cleanPhone.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  }

  // Se for fixo internacional (12 dígitos - 55 DDD xxxx-xxxx)
  if (cleanPhone.length === 12) {
    return cleanPhone.replace(/(\d{2})(\d{2})(\d{4})(\d{4})/, "+$1 ($2) $3-$4");
  }

  // Se for apenas o número sem DDD (9 dígitos para celular, 8 para fixo)
  if (cleanPhone.length === 9) {
    // Assume celular (9xxxx-xxxx)
    return cleanPhone.replace(/(\d{5})(\d{4})/, "$1-$2");
  }

  if (cleanPhone.length === 8) {
    // Assume fixo (xxxx-xxxx)
    return cleanPhone.replace(/(\d{4})(\d{4})/, "$1-$2");
  }

  // Retorna original se não se encaixar em nenhum padrão
  return phone;
}
