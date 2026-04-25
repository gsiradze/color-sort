import type { CSSProperties, ReactNode } from 'react';

interface HeaderProps {
  readonly left?: ReactNode;
  readonly center?: ReactNode;
  readonly right?: ReactNode;
  readonly style?: CSSProperties;
}

export function Header({ left, center, right, style }: HeaderProps) {
  return (
    <header
      className="px-5 py-3 flex items-center justify-between gap-3"
      style={{ minHeight: 52, ...style }}
    >
      <div className="flex-1 flex items-center justify-start">{left ?? <span />}</div>
      <div className="flex items-center justify-center">{center}</div>
      <div className="flex-1 flex items-center justify-end">{right ?? <span />}</div>
    </header>
  );
}

interface IconButtonProps {
  readonly onClick: () => void;
  readonly children: ReactNode;
  readonly label: string;
  readonly size?: number;
  readonly variant?: 'ghost' | 'paper';
}

export function IconButton({
  onClick,
  children,
  label,
  size = 40,
  variant = 'ghost',
}: IconButtonProps) {
  const style: CSSProperties =
    variant === 'paper'
      ? {
          width: size,
          height: size,
          borderRadius: 14,
          background: 'rgba(255,248,232,0.7)',
          border: '1.5px solid rgba(42,39,34,0.12)',
          boxShadow: '0 2px 6px rgba(60,40,20,0.12)',
        }
      : {
          width: size,
          height: size,
          borderRadius: 14,
          background: 'transparent',
          border: 'none',
        };
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex items-center justify-center text-ps-ink active:scale-[0.95] transition-transform"
      style={style}
    >
      {children}
    </button>
  );
}
