import { HDIcon } from './HDIcon';

interface StarRowProps {
  readonly earned: number;
  readonly size?: number;
  readonly gap?: number;
  readonly activeColor?: string;
  readonly idleColor?: string;
}

export function StarRow({
  earned,
  size = 12,
  gap = 3,
  activeColor = 'var(--paint-gold)',
  idleColor = 'var(--paint-gold-faint)',
}: StarRowProps) {
  return (
    <div style={{ display: 'inline-flex', gap }}>
      {[0, 1, 2].map(i => {
        const isEarned = i < earned;
        return (
          <HDIcon
            key={i}
            name="star"
            size={size}
            stroke={isEarned ? activeColor : idleColor}
            fill={isEarned ? activeColor : 'none'}
            strokeWidth={1.6}
          />
        );
      })}
    </div>
  );
}
