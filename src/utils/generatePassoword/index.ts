
export const generateSecurePassword = (options: {
    length: number;
    numbers: boolean;
    symbols: boolean;
    uppercase: boolean;
    lowercase: boolean;
}): string => {
    // Validar parâmetros de entrada
    if (options.length < 4) {
        throw new Error('O comprimento mínimo da senha deve ser 4');
    }

    if (!options.numbers && !options.symbols && !options.uppercase && !options.lowercase) {
        throw new Error('Pelo menos um tipo de caractere deve ser habilitado');
    }

    // Conjuntos de caracteres
    const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
    const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numberChars = '0123456789';
    const symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    // Criar pool de caracteres baseado nas opções
    let charPool = '';
    if (options.lowercase) charPool += lowercaseChars;
    if (options.uppercase) charPool += uppercaseChars;
    if (options.numbers) charPool += numberChars;
    if (options.symbols) charPool += symbolChars;

    // Garantir que pelo menos um caractere de cada tipo selecionado seja incluído
    const mandatoryChars: string[] = [];
    if (options.lowercase) {
        mandatoryChars.push(lowercaseChars[Math.floor(Math.random() * lowercaseChars.length)]);
    }
    if (options.uppercase) {
        mandatoryChars.push(uppercaseChars[Math.floor(Math.random() * uppercaseChars.length)]);
    }
    if (options.numbers) {
        mandatoryChars.push(numberChars[Math.floor(Math.random() * numberChars.length)]);
    }
    if (options.symbols) {
        mandatoryChars.push(symbolChars[Math.floor(Math.random() * symbolChars.length)]);
    }

    // Gerar o restante dos caracteres aleatoriamente
    const remainingLength = options.length - mandatoryChars.length;
    let password = '';

    for (let i = 0; i < remainingLength; i++) {
        password += charPool[Math.floor(Math.random() * charPool.length)];
    }

    // Adicionar os caracteres obrigatórios e embaralhar
    password += mandatoryChars.join('');
    password = password.split('').sort(() => Math.random() - 0.5).join('');

    return password;
};