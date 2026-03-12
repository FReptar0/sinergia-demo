// ─── Display Formatters for Cotizador Sinergia ──────────────

export function formatCurrency(n) {
  if (n == null) n = 0;
  return '$ ' + Number(n).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatDate(str) {
  if (!str) return '';
  const [year, month, day] = str.split('-');
  return `${day}/${month}/${year}`;
}

export function formatQuantity(n) {
  if (n == null) return '0.00';
  return Number(n).toFixed(2);
}
