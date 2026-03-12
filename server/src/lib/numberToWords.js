/**
 * Converts a numeric amount to Spanish text for Mexican business documents.
 *
 * Example:
 *   numberToWords(689220.57)
 *   // => "SON SEISCIENTOS OCHENTA Y NUEVE MIL DOSCIENTOS VEINTE PESOS 57/100 M.N."
 *
 * Handles amounts from 0 up to 999,999,999.99
 */

const UNIDADES = [
  'CERO', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO',
  'SEIS', 'SIETE', 'OCHO', 'NUEVE', 'DIEZ',
  'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE',
];

const DIECIS = [
  'DIECISEIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE',
];

const VEINTIS = [
  'VEINTE', 'VEINTIUN', 'VEINTIDOS', 'VEINTITRES', 'VEINTICUATRO',
  'VEINTICINCO', 'VEINTISEIS', 'VEINTISIETE', 'VEINTIOCHO', 'VEINTINUEVE',
];

const DECENAS = [
  '', '', '', 'TREINTA', 'CUARENTA', 'CINCUENTA',
  'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA',
];

const CENTENAS = [
  '', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS',
  'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS',
];

/**
 * Converts an integer from 1 to 99 into Spanish text.
 */
function decenasToWords(n) {
  if (n <= 0) return '';
  if (n <= 15) return UNIDADES[n];
  if (n <= 19) return DIECIS[n - 16];
  if (n <= 29) return VEINTIS[n - 20];

  const decena = Math.floor(n / 10);
  const unidad = n % 10;

  if (unidad === 0) return DECENAS[decena];
  return `${DECENAS[decena]} Y ${UNIDADES[unidad]}`;
}

/**
 * Converts an integer from 1 to 999 into Spanish text.
 */
function centenasToWords(n) {
  if (n <= 0) return '';
  if (n < 100) return decenasToWords(n);

  // Special case: 100 exactly is "CIEN", not "CIENTO"
  if (n === 100) return 'CIEN';

  const centena = Math.floor(n / 100);
  const resto = n % 100;

  if (resto === 0) return CENTENAS[centena];
  return `${CENTENAS[centena]} ${decenasToWords(resto)}`;
}

/**
 * Converts an integer from 0 to 999,999,999 into Spanish text.
 */
function integerToWords(n) {
  if (n === 0) return 'CERO';
  if (n < 0) return `MENOS ${integerToWords(-n)}`;

  let result = '';

  // Millions: 1,000,000 - 999,999,999
  const millones = Math.floor(n / 1000000);
  if (millones > 0) {
    if (millones === 1) {
      result += 'UN MILLON';
    } else {
      result += `${centenasToWords(millones)} MILLONES`;
    }

    const resto = n % 1000000;
    if (resto === 0) {
      // "UN MILLON DE PESOS" — the caller appends "DE" when needed
      return result;
    }
    result += ' ';
  }

  // Thousands: 1,000 - 999,999
  const miles = Math.floor((n % 1000000) / 1000);
  if (miles > 0) {
    if (miles === 1) {
      // "MIL" never "UN MIL"
      result += 'MIL';
    } else {
      result += `${centenasToWords(miles)} MIL`;
    }

    const resto = n % 1000;
    if (resto === 0) return result;
    result += ' ';
  }

  // Hundreds, tens, units: 1 - 999
  const centenas = n % 1000;
  if (centenas > 0) {
    result += centenasToWords(centenas);
  }

  return result;
}

/**
 * Converts a numeric amount to the standard Mexican business document format.
 *
 * @param {number} amount - The amount to convert (0 to 999,999,999.99)
 * @returns {string} The amount in words, e.g.
 *   "SON SEISCIENTOS OCHENTA Y NUEVE MIL DOSCIENTOS VEINTE PESOS 57/100 M.N."
 */
export function numberToWords(amount) {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return 'SON CERO PESOS 00/100 M.N.';
  }

  const abs = Math.abs(amount);
  const intPart = Math.floor(abs);
  const centavos = Math.round((abs - intPart) * 100);

  // Format cents as 2-digit string
  const centsStr = String(centavos).padStart(2, '0');

  const wordsInt = integerToWords(intPart);

  // When the integer part is an exact multiple of a million with nothing below,
  // Spanish requires "DE" before "PESOS": "UN MILLON DE PESOS"
  const needsDe = intPart > 0 && intPart % 1000000 === 0;
  const connector = needsDe ? ' DE' : '';

  return `SON ${wordsInt}${connector} PESOS ${centsStr}/100 M.N.`;
}
