export function maskCnpj(value: string) {
   if (!value) return "";

   const onlyNumbers = value.replace(/\D/g, "").slice(0, 14); // Garante no máximo 14 caracteres

   let formatted = onlyNumbers;

   if (onlyNumbers.length > 2)
      formatted = onlyNumbers.replace(/(\d{2})(\d)/, "$1.$2");

   if (onlyNumbers.length > 5)
      formatted = formatted.replace(/(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");

   if (onlyNumbers.length > 8)
      formatted = formatted.replace(
         /(\d{2})\.(\d{3})\.(\d{3})(\d)/,
         "$1.$2.$3/$4"
      );

   if (onlyNumbers.length > 12)
      formatted = formatted.replace(
         /(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/,
         "$1.$2.$3/$4-$5"
      );

   return formatted;
}
