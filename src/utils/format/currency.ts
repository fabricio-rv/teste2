export const maskCurrency = (value: string) => {
   if (!value) return "";

   const numericValue = value.replace(/\D/g, "");
   if (!numericValue) return "";

   const floatValue = parseFloat(numericValue) / 100;

   return floatValue.toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      useGrouping: true, // Mantém separadores de milhar
   });
};
