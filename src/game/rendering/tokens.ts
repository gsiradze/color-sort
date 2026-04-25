export const colors = {
  wood: 0xc9a878,
  woodDeep: 0xb8945f,
  walnut: 0x8b6b47,
  walnutDeep: 0x6e5235,
  ink: 0x2a2722,
  inkSoft: 0x4a4239,
  paper: 0xede6d8,
  paperSoft: 0xe3d9c4,
  metal: 0xa8a099,
  metalHi: 0xc9c2b8,
  metalLo: 0x7f7870,
  metalDark: 0x5a534a,
  gold: 0xb08842,
  goldSoft: 0xd4a961,
} as const;

export const hex = {
  wood: '#c9a878',
  woodDeep: '#b8945f',
  walnut: '#8b6b47',
  walnutDeep: '#6e5235',
  ink: '#2a2722',
  inkSoft: '#4a4239',
  inkMute: '#7a6e5e',
  paper: '#ede6d8',
  gold: '#b08842',
  goldSoft: '#d4a961',
} as const;

export const hexDark = {
  wood: '#2d211a',
  woodDeep: '#231914',
  walnut: '#1a120d',
  ink: '#ede6d8',
  inkSoft: '#d2c8b4',
  inkMute: '#a89680',
  paper: '#3a2e24',
  gold: '#d4a961',
  goldSoft: '#e6c786',
} as const;

export const layout = {
  canvasWidth: 390,
  canvasHeight: 844,
} as const;

export const PAINT_SPLATTER: ReadonlyArray<readonly [number, number, number, string]> = [
  [40, 220, 2, '#8a9f7d'],
  [355, 310, 3, '#b96b4b'],
  [70, 620, 2.5, '#6a7e93'],
  [300, 660, 2, '#c69647'],
  [180, 700, 1.5, '#7a3430'],
  [340, 140, 1.8, '#3e7374'],
  [90, 170, 1.3, '#c48c8c'],
];
