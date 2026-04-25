import { AUTO, Game, Scale } from 'phaser';
import type { Types } from 'phaser';
import { BootScene } from './scenes/BootScene';
import { WorkbenchScene } from './scenes/WorkbenchScene';
import { colors, layout } from './rendering/tokens';

const config: Types.Core.GameConfig = {
  type: AUTO,
  width: layout.canvasWidth,
  height: layout.canvasHeight,
  parent: 'game-container',
  backgroundColor: colors.wood,
  scale: {
    mode: Scale.FIT,
    autoCenter: Scale.CENTER_BOTH,
  },
  render: {
    antialias: true,
    pixelArt: false,
  },
  scene: [BootScene, WorkbenchScene],
};

export function startGame(parent: string): Game {
  return new Game({ ...config, parent });
}
