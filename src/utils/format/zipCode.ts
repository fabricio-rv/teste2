export const maskZipCode = (value: string) => {
   if (!value) return "";

   const cleanValue = value.replace(/\D/g, "").slice(0, 8);

   // if (cleanValue.length >= 8) return value;

   return cleanValue.replace(/(\d{5})(\d{2})/, "$1-$2");
};
