export function formatDate(dataISO: string) {
    const data = new Date(dataISO);
    const dia = String(data.getDate()).padStart(2, '0');
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const ano = data.getFullYear();
    return `${dia}/${mes}/${ano}`;
};

export function formatPhoneNumber(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');

    // Remove o código do país se existir (55)
    let numberWithoutCountryCode = cleaned;
    if (cleaned.startsWith('55') && cleaned.length > 2) {
        numberWithoutCountryCode = cleaned.substring(2);
    }

    // Formata números de 10 dígitos (DDD + 8 dígitos)
    if (numberWithoutCountryCode.length === 10) {
        const match = numberWithoutCountryCode.match(/^(\d{2})(\d{4})(\d{4})$/);
        if (match) {
            return `(${match[1]}) ${match[2]}-${match[3]}`;
        }
    }

    // Formata números de 11 dígitos (DDD + 9 dígitos)
    if (numberWithoutCountryCode.length === 11) {
        const match = numberWithoutCountryCode.match(/^(\d{2})(\d{5})(\d{4})$/);
        if (match) {
            return `(${match[1]}) ${match[2]}-${match[3]}`;
        }
    }

    // Retorna o número original se não conseguir formatar
    return phone;
};

export function formatCEP(cep: string): string {
    return cep.replace(/^(\d{5})(\d{3})$/, "$1-$2");
};

export function formatCPF(cpf: string): string {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
};

export function formatCNPJ(cnpj: string): string {
    return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
};

export function formatPIS(pis: string): string {
    const cleaned = pis.replace(/\D/g, '');
    if (cleaned.length !== 11) {
        return pis;
    }
    return cleaned.replace(/(\d{3})(\d{5})(\d{2})(\d{1})/, "$1.$2.$3-$4");
};

export function formatCurrency(value: number | string): string {
    // Converte para número se for string
    const numericValue = typeof value === 'string' ? parseFloat(value) : value;

    // Formata para o padrão brasileiro
    return numericValue.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 2
    });
};

export function formatDateToYYYYMMDD(date: Date): string {
    if (!date) return '';

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}/${month}/${day}`;
};

export const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);

    // Formata a data: DD/MM/YYYY HH:MM
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${day}/${month}/${year} ${hours}:${minutes}`;
};