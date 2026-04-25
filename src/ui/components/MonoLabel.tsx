import type { CSSProperties, ReactNode } from 'react';

interface MonoLabelProps {
  readonly children: ReactNode;
  readonly size?: number;
  readonly color?: string;
  readonly style?: CSSProperties;
}

export function MonoLabel({ children, size = 10, color, style }: MonoLabelProps) {
  return (
    <span
      className="font-mono"
      style={{
        fontSize: size,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: color ?? 'var(--ps-ink-mute)',
        fontWeight: 500,
        ...style,
      }}
    >
      {children}
    </span>
  );
}
