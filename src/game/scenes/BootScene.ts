import { Scene } from 'phaser';

const FONT_READY_TIMEOUT_MS = 1500;

export class BootScene extends Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    const start = (): void => {
      if (this.scene.isActive('Boot')) this.scene.start('Workbench');
    };
    const fonts = typeof document !== 'undefined' ? document.fonts : null;
    if (!fonts || typeof fonts.ready?.then !== 'function') {
      start();
      return;
    }
    const timeout = new Promise<void>(resolve => setTimeout(resolve, FONT_READY_TIMEOUT_MS));
    Promise.race([fonts.ready.then(() => undefined), timeout]).then(start, start);
  }
}
