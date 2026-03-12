import { formatCurrency } from '../../lib/formatters';

export default function CurrencyDisplay({ amount, className = '' }) {
  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {formatCurrency(amount)}
    </span>
  );
}
