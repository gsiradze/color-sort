export type TierId = 'workshop' | 'studio' | 'attic' | 'cellar' | 'atelier';

export interface Tier {
  readonly id: TierId;
  readonly label: string;
  readonly flavor: string;
  readonly firstLevel: number;
  readonly lastLevel: number;
  readonly stop: number;
  readonly cans: number;
  readonly colors: number;
  readonly empties: number;
  readonly targetPours: readonly [number, number];
}

export const TIERS: readonly Tier[] = [
  {
    id: 'workshop',
    label: 'Workshop',
    flavor: 'A few cans, a few colors. Find your footing.',
    firstLevel: 1,
    lastLevel: 40,
    stop: 0,
    cans: 4,
    colors: 2,
    empties: 2,
    targetPours: [2, 5],
  },
  {
    id: 'studio',
    label: 'Studio',
    flavor: 'Lines start to cross. Think a step ahead.',
    firstLevel: 41,
    lastLevel: 80,
    stop: 1,
    cans: 6,
    colors: 4,
    empties: 2,
    targetPours: [6, 10],
  },
  {
    id: 'attic',
    label: 'The Attic',
    flavor: 'Dust and old pigments. More to untangle.',
    firstLevel: 81,
    lastLevel: 120,
    stop: 2,
    cans: 8,
    colors: 6,
    empties: 2,
    targetPours: [10, 16],
  },
  {
    id: 'cellar',
    label: 'The Cellar',
    flavor: 'Cold stone, cool head. The stack grows.',
    firstLevel: 121,
    lastLevel: 160,
    stop: 3,
    cans: 11,
    colors: 9,
    empties: 2,
    targetPours: [16, 24],
  },
  {
    id: 'atelier',
    label: 'Atelier',
    flavor: 'Every color on the shelf. No shortcuts.',
    firstLevel: 161,
    lastLevel: 200,
    stop: 4,
    cans: 14,
    colors: 12,
    empties: 2,
    targetPours: [24, 34],
  },
];

export const FIRST_TIER_WARMUP = 15;

export function tierForLevel(levelId: number): Tier {
  for (const tier of TIERS) {
    if (levelId >= tier.firstLevel && levelId <= tier.lastLevel) return tier;
  }
  return TIERS[TIERS.length - 1]!;
}

export interface LevelSpec {
  readonly cans: number;
  readonly colors: number;
  readonly empties: number;
  readonly targetPours: number;
  readonly capacity: number;
}

const CAPACITY = 4;

export function specForLevel(levelId: number): LevelSpec {
  const tier = tierForLevel(levelId);
  // Within-tier: ramp from minCans/minColors/minPours to tier.max.
  const span = tier.lastLevel - tier.firstLevel;
  const t = span === 0 ? 1 : (levelId - tier.firstLevel) / span;

  let cans = tier.cans;
  let colors = tier.colors;
  let pours = Math.round(tier.targetPours[0] + t * (tier.targetPours[1] - tier.targetPours[0]));

  // The first 15 levels are trivially easy to hit a quick-win streak.
  if (levelId <= FIRST_TIER_WARMUP) {
    const easy = Math.round(2 + (levelId - 1) * (5 / Math.max(1, FIRST_TIER_WARMUP - 1)));
    pours = Math.min(pours, Math.max(2, easy));
    if (levelId <= 5) {
      cans = 4;
      colors = 2;
    } else if (levelId <= 10) {
      cans = 5;
      colors = 3;
    }
  }

  return {
    cans,
    colors,
    empties: tier.empties,
    targetPours: pours,
    capacity: CAPACITY,
  };
}
