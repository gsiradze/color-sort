import { HDIcon } from './HDIcon';

interface StreakBadgeProps {
  readonly days: number;
}

export function StreakBadge({ days }: StreakBadgeProps) {
  return (
    <div
      className="inline-flex items-center gap-1.5 font-mono"
      style={{
        padding: '5px 11px',
        borderRadius: 999,
        border: '1.5px solid var(--paint-gold-faint)',
        background: 'rgba(255,248,232,0.55)',
        color: 'var(--paint-gold-deep)',
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.08em',
      }}
      aria-label={`Streak: ${days} day${days === 1 ? '' : 's'}`}
    >
      <HDIcon name="flame" size={12} stroke="var(--paint-gold)" strokeWidth={1.6} />
      {days}
    </div>
  );
}
