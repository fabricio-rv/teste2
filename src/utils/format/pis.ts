export function maskPis (value: string){
    if (!value) return "";

    // Remove tudo que não é dígito
    value = value.replace(/\D/g, "");

    // Aplica a máscara: 000.00000.00-0
    if (value.length <= 3) {
        return value;
    }
    if (value.length <= 8) {
        return `${value.slice(0, 3)}.${value.slice(3)}`;
    }
    if (value.length <= 10) {
        return `${value.slice(0, 3)}.${value.slice(3, 8)}.${value.slice(8)}`;
    }
    return `${value.slice(0, 3)}.${value.slice(3, 8)}.${value.slice(8, 10)}-${value.slice(10, 11)}`;
};