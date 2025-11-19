export function maskDate(value: string) {
   if (!value) return "";

   const onlyNumbers = value.replace(/\D/g, "").slice(0, 8); // Garante no máximo 8 caracteres

   let formatted = onlyNumbers;


   if (onlyNumbers.length > 2)
      formatted = onlyNumbers.replace(/(\d{2})(\d)/, "$1/$2");

   if (onlyNumbers.length > 4)
      formatted = formatted.replace(/(\d{2})\/(\d{2})(\d+)/, "$1/$2/$3");

   return formatted;
}
