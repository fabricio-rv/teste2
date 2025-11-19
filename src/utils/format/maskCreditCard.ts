export function maskCreditCard(value: string) {
    // Remove tudo que não é dígito
    const cleaned = value.replace(/\D/g, '');

    // Detecta o tipo de cartão pelo primeiro dígito
    const firstDigit = cleaned.charAt(0);
    let pattern;

    if (firstDigit === '4') { // Visa
        pattern = /(\d{4})(\d{4})(\d{4})(\d{4})?/;
    } else if (firstDigit === '5') { // Mastercard
        pattern = /(\d{4})(\d{4})(\d{4})(\d{4})?/;
    } else if (firstDigit === '3') { // American Express
        pattern = /(\d{4})(\d{6})(\d{5})?/;
    } else { // Padrão genérico
        pattern = /(\d{4})(\d{4})(\d{4})(\d{4})?/;
    }

    // Aplica a formatação
    const match = cleaned.match(pattern);
    if (match) {
        return match.slice(1).filter(Boolean).join(' ');
    }

    return cleaned;
};