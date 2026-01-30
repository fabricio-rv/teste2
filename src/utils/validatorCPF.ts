// export function validatorCPF(cpf: string): string | boolean {
//   cpf = cpf.replace(/[^\d]+/g, "");

//   if (cpf.length !== 11) return false;

//   if (/^(\d)\1+$/.test(cpf)) return false;

//   const calcularDigito = (cpfParcial: string, pesos: number[]): number => {
//     const soma = cpfParcial
//       .split("")
//       .reduce((acc, num, index) => acc + parseInt(num, 10) * pesos[index], 0);

//     const resto = soma % 11;
//     return resto < 2 ? 0 : 11 - resto;
//   };

//   const pesosPrimeiroDigito = [10, 9, 8, 7, 6, 5, 4, 3, 2];
//   const pesosSegundoDigito = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2];

//   const primeiroDigito = calcularDigito(cpf.slice(0, 9), pesosPrimeiroDigito);

//   const segundoDigito = calcularDigito(cpf.slice(0, 9) + primeiroDigito, pesosSegundoDigito);

//   return primeiroDigito === parseInt(cpf[9], 10) && segundoDigito === parseInt(cpf[10], 10);
// }

export function validatorCPF(cpf: string): boolean {
  console.log("🔍 Validando CPF:", {
    input: cpf,
    tipo: typeof cpf,
    length: cpf?.length,
  });

  if (!cpf) return false;

  // Limpa completamente
  cpf = cpf.replace(/[^\d]+/g, "");

  if (cpf.length !== 11) return false;

  // Evita CPFs com todos dígitos iguais
  if (/^(\d)\1+$/.test(cpf)) return false;

  const calcularDigito = (cpfParcial: string, pesos: number[]): number => {
    const soma = cpfParcial
      .split("")
      .reduce((acc, num, index) => acc + parseInt(num, 10) * pesos[index], 0);

    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };

  const pesosPrimeiroDigito = [10, 9, 8, 7, 6, 5, 4, 3, 2];
  const pesosSegundoDigito = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2];

  const primeiroDigito = calcularDigito(cpf.slice(0, 9), pesosPrimeiroDigito);
  const segundoDigito = calcularDigito(cpf.slice(0, 9) + primeiroDigito, pesosSegundoDigito);

  return primeiroDigito === parseInt(cpf[9], 10) && segundoDigito === parseInt(cpf[10], 10);
}
