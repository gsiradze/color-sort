export interface PaintColor {
  readonly id: number;
  readonly slug: string;
  readonly hex: string;
  readonly name: string;
  readonly pattern: PatternKind;
}

export type PatternKind =
  | 'triangle'
  | 'leaf'
  | 'dot'
  | 'diamond'
  | 'wave'
  | 'sun'
  | 'cross'
  | 'square'
  | 'ring'
  | 'x'
  | 'star'
  | 'hatch';

export const PAINT_PALETTE: readonly PaintColor[] = [
  { id: 0, slug: 'terracotta', hex: '#b96b4b', name: 'Terracotta', pattern: 'triangle' },
  { id: 1, slug: 'sage', hex: '#8a9f7d', name: 'Sage', pattern: 'leaf' },
  { id: 2, slug: 'ochre', hex: '#c69647', name: 'Ochre', pattern: 'dot' },
  { id: 3, slug: 'rose', hex: '#c48c8c', name: 'Dusty Rose', pattern: 'diamond' },
  { id: 4, slug: 'slate', hex: '#6a7e93', name: 'Slate Blue', pattern: 'wave' },
  { id: 5, slug: 'butter', hex: '#d9bd6f', name: 'Butter', pattern: 'sun' },
  { id: 6, slug: 'teal', hex: '#3e7374', name: 'Deep Teal', pattern: 'cross' },
  { id: 7, slug: 'oxblood', hex: '#7a3430', name: 'Oxblood', pattern: 'square' },
  { id: 8, slug: 'cream', hex: '#e6d4a8', name: 'Cream', pattern: 'ring' },
  { id: 9, slug: 'charcoal', hex: '#3a3834', name: 'Charcoal', pattern: 'x' },
  { id: 10, slug: 'plum', hex: '#6b4560', name: 'Plum', pattern: 'star' },
  { id: 11, slug: 'moss', hex: '#586b3e', name: 'Moss', pattern: 'hatch' },
];

export function paintById(id: number): PaintColor {
  const c = PAINT_PALETTE[id];
  if (!c) throw new Error(`Unknown color id ${id}`);
  return c;
}
