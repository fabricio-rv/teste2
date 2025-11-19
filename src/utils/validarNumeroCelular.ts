export function validarNumeroCelular(numero: string) {
    const numeroLimpo = numero.replace(/[\s()-]/g, "");

    const regexCelular = /^\+\d{1,3}\d{10,14}$/;
    return regexCelular.test(numeroLimpo);
}

export function formatNumeroCelular(numero: string) {
    const numeroLimpo = numero.replace(/[\s()-]/g, "");

    return numeroLimpo;
}
