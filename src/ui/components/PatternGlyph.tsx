import type { PatternKind } from '../../game/domain/palette';

interface PatternGlyphProps {
  readonly kind: PatternKind;
  readonly size?: number;
  readonly stroke?: string;
}

export function PatternGlyph({ kind, size = 14, stroke = '#2a2722' }: PatternGlyphProps) {
  const s = {
    width: size,
    height: size,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
    stroke,
  };
  const sw = 1.6;
  switch (kind) {
    case 'triangle':
      return <svg viewBox="0 0 16 16" {...s}><path strokeWidth={sw} d="M8 3.5 L13 12.5 L3 12.5 Z"/></svg>;
    case 'leaf':
      return <svg viewBox="0 0 16 16" {...s}><path strokeWidth={sw} d="M3.5 12.5 C3.5 7 7 3.5 12.5 3.5 C12.5 9 9 12.5 3.5 12.5 Z"/><path strokeWidth={sw} d="M5 11 L11 5"/></svg>;
    case 'dot':
      return <svg viewBox="0 0 16 16" {...s}><circle cx="8" cy="8" r="3.2" fill={stroke} stroke="none"/></svg>;
    case 'diamond':
      return <svg viewBox="0 0 16 16" {...s}><path strokeWidth={sw} d="M8 3 L13 8 L8 13 L3 8 Z"/></svg>;
    case 'wave':
      return <svg viewBox="0 0 16 16" {...s}><path strokeWidth={sw} d="M2 8 Q 5 5, 8 8 T 14 8"/><path strokeWidth={sw} d="M2 11.5 Q 5 8.5, 8 11.5 T 14 11.5" opacity="0.6"/></svg>;
    case 'sun':
      return <svg viewBox="0 0 16 16" {...s}><circle strokeWidth={sw} cx="8" cy="8" r="2.6"/><path strokeWidth={sw} d="M8 2 V3.5 M8 12.5 V14 M2 8 H3.5 M12.5 8 H14 M3.7 3.7 L4.8 4.8 M11.2 11.2 L12.3 12.3 M3.7 12.3 L4.8 11.2 M11.2 4.8 L12.3 3.7"/></svg>;
    case 'cross':
      return <svg viewBox="0 0 16 16" {...s}><path strokeWidth={sw} d="M8 3 V13 M3 8 H13"/></svg>;
    case 'square':
      return <svg viewBox="0 0 16 16" {...s}><rect strokeWidth={sw} x="3.5" y="3.5" width="9" height="9" rx="1"/></svg>;
    case 'ring':
      return <svg viewBox="0 0 16 16" {...s}><circle strokeWidth={sw} cx="8" cy="8" r="4"/></svg>;
    case 'x':
      return <svg viewBox="0 0 16 16" {...s}><path strokeWidth={sw} d="M4 4 L12 12 M12 4 L4 12"/></svg>;
    case 'star':
      return <svg viewBox="0 0 16 16" {...s}><path strokeWidth={sw} d="M8 2.6 L9.5 6.5 L13.6 6.6 L10.3 9.1 L11.5 13.1 L8 10.7 L4.5 13.1 L5.7 9.1 L2.4 6.6 L6.5 6.5 Z"/></svg>;
    case 'hatch':
      return <svg viewBox="0 0 16 16" {...s}><path strokeWidth={sw} d="M3 10 L6 7 M6 13 L11 8 M9 13 L13 9"/></svg>;
  }
}
