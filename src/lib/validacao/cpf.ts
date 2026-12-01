export function somenteDigitos(texto: string): string {
  return texto.replace(/\D/g, '');
}

function digitoVerificador(digitos: number[]): number {
  const pesoInicial = digitos.length + 1;
  const soma = digitos.reduce(
    (total, digito, indice) => total + digito * (pesoInicial - indice),
    0,
  );
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

/** CPF com 11 dígitos e os dois dígitos verificadores corretos (aceita com ou sem máscara). */
export function cpfValido(cpf: string): boolean {
  const texto = somenteDigitos(cpf);
  if (texto.length !== 11 || /^(\d)\1{10}$/.test(texto)) return false;
  const digitos = [...texto].map(Number);
  const primeiro = digitoVerificador(digitos.slice(0, 9));
  const segundo = digitoVerificador(digitos.slice(0, 10));
  return primeiro === digitos[9] && segundo === digitos[10];
}
