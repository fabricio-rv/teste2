export function validarNumeroCelular(numero: string) {
  const numeroLimpo = numero.replace(/[\s()-]/g, "");

  const regexCelular = /^\+\d{1,3}\d{10,14}$/;
  return regexCelular.test(numeroLimpo);
}

export function formatNumeroCelular(numero: string) {
  const numeroLimpo = numero.replace(/[\s()-]/g, "");

  return numeroLimpo;
}

export function validarNumeroCelularBrasileiro(numero: string) {
  // Remove todos os caracteres não numéricos
  const numeroLimpo = numero.replace(/\D/g, "");

  // Verifica se tem entre 10 e 11 dígitos (com DDD)
  // 10 dígitos: (DDD) 9999-9999 (fixo sem 9)
  // 11 dígitos: (DDD) 9 9999-9999 (celular com 9)

  // Verifica se é um celular (começa com 9 depois do DDD)
  if (numeroLimpo.length === 11) {
    // Verifica se o DDD é válido (11 a 99)
    const ddd = numeroLimpo.substring(0, 2);
    const primeiroDigitoCelular = numeroLimpo.substring(2, 3);

    return /^[1-9]{2}$/.test(ddd) && primeiroDigitoCelular === "9";
  } else if (numeroLimpo.length === 10) {
    // Telefone fixo
    const ddd = numeroLimpo.substring(0, 2);
    return /^[1-9]{2}$/.test(ddd);
  }

  return false;
}
