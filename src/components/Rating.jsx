import Icon from './Icon';

export default function Rating({ value, count, showValue = true, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm ${className}`}>
      <Icon name="star" size={16} className="text-amber-400" strokeWidth={0} />
      {showValue && <span className="font-extrabold text-ink">{Number(value).toFixed(1)}</span>}
      {count !== undefined && <span className="text-slate-400">({count})</span>}
    </span>
  );
}
