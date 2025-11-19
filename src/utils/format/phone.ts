export function maskPhoneNumber(value: string) {
   if (!value) return "";

   // Remove tudo que não for número
   value = value.replace(/\D/g, "");

   // Adiciona +55 se não estiver presente
   if (!value.startsWith("55") || !value.startsWith("5")) {
      value = "+55" + value;
   }

   // Aplica a máscara: +55 (DD) 9 9999-9999
   const formmated = value.replace(
      /^(\d{2})(\d{2})(\d{1})(\d{4})(\d{4})$/,
      "+$1 ($2) $3 $4-$5"
   );

   return formmated;
}
