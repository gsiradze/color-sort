interface WordmarkProps {
  readonly size?: number;
  readonly color?: string;
  readonly accent?: string;
}

export function Wordmark({
  size = 68,
  color = 'var(--ps-ink)',
  accent = 'var(--paint-gold)',
}: WordmarkProps) {
  return (
    <h1
      className="font-serif"
      style={{
        fontSize: size,
        fontWeight: 500,
        color,
        margin: 0,
        letterSpacing: -1,
        lineHeight: 0.95,
        fontVariationSettings: '"SOFT" 40, "WONK" 1',
      }}
    >
      Paint
      <span style={{ color: accent, fontStyle: 'italic', fontWeight: 500 }}>Sort</span>
    </h1>
  );
}
