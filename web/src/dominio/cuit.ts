/** Dígito verificador de CUIL y CUIT (módulo 11). */
const PESOS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

export function cuitValido(texto: string): boolean {
  if (!/^\d{2}-?\d{8}-?\d$/.test(texto.trim())) return false;
  const d = texto.replace(/\D/g, "").split("").map(Number);
  const resto = PESOS.reduce((suma, peso, i) => suma + peso * d[i], 0) % 11;
  const verificador = resto === 0 ? 0 : 11 - resto;
  return verificador !== 10 && verificador === d[10];
}
