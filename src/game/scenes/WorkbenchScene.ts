import { Display, Math as PMath, Scene, Scenes } from 'phaser';
import type { GameObjects } from 'phaser';
import { EventBus } from '../EventBus';
import { PAINT_SPLATTER, colors, layout } from '../rendering/tokens';

const GRAIN_SPACING = 7;
const SEAM_ALPHA_LIGHT = 0.1;
const SEAM_ALPHA_DARK = 0.22;

export class WorkbenchScene extends Scene {
  private graphics!: GameObjects.Graphics;
  private dark = false;
  private arcs: GameObjects.Graphics[] = [];

  constructor() {
    super('Workbench');
  }

  create(): void {
    this.graphics = this.add.graphics();
    this.drawBackground();
    this.drawSplatter();

    EventBus.on('workbench:set-dark', this.handleSetDark, this);
    EventBus.on('workbench:pour-arc', this.handlePourArc, this);

    this.events.once(Scenes.Events.SHUTDOWN, () => {
      EventBus.off('workbench:set-dark', this.handleSetDark, this);
      EventBus.off('workbench:pour-arc', this.handlePourArc, this);
      for (const a of this.arcs) a.destroy();
      this.arcs = [];
    });

    EventBus.emit('scene-ready', 'Workbench');
  }

  private handleSetDark = (dark: boolean): void => {
    if (this.dark === dark) return;
    this.dark = dark;
    this.graphics.clear();
    this.drawBackground();
    this.drawSplatter();
  };

  private handlePourArc = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    hex: string,
  ): void => {
    const arc = this.add.graphics();
    const c = Display.Color.HexStringToColor(hex).color;
    const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 36 };
    arc.lineStyle(6, c, 0.95);
    const start = { x: from.x, y: from.y };
    arc.beginPath();
    arc.moveTo(start.x, start.y);

    // Animate a growing bezier that traces the pour.
    const frames = 14;
    let frame = 0;
    const ctrl = { x: mid.x, y: mid.y };
    const tween = this.time.addEvent({
      delay: 24,
      repeat: frames - 1,
      callback: () => {
        frame += 1;
        const t = frame / frames;
        arc.clear();
        arc.lineStyle(6, c, 0.95);
        arc.beginPath();
        arc.moveTo(start.x, start.y);
        const steps = 20;
        for (let i = 1; i <= steps; i++) {
          const u = (i / steps) * t;
          const x = PMath.Interpolation.QuadraticBezier(u, start.x, ctrl.x, to.x);
          const y = PMath.Interpolation.QuadraticBezier(u, start.y, ctrl.y, to.y);
          arc.lineTo(x, y);
        }
        arc.strokePath();
      },
    });
    this.time.delayedCall(frames * 24 + 120, () => {
      this.tweens.add({
        targets: arc,
        alpha: 0,
        duration: 140,
        onComplete: () => {
          arc.destroy();
          this.arcs = this.arcs.filter(a => a !== arc);
        },
      });
      tween.remove();
    });
    this.arcs.push(arc);
  };

  private drawBackground(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const base = this.dark ? 0x2d211a : colors.wood;
    const deep = this.dark ? 0x1c140f : colors.woodDeep;

    // Vertical gradient.
    const steps = 64;
    for (let i = 0; i < steps; i++) {
      const from = Display.Color.IntegerToColor(base);
      const to = Display.Color.IntegerToColor(deep);
      const rgb = Display.Color.Interpolate.ColorWithColor(from, to, steps - 1, i);
      const c = Display.Color.GetColor(rgb.r, rgb.g, rgb.b);
      this.graphics.fillStyle(c, 1);
      this.graphics.fillRect(0, (i * h) / steps, w, h / steps + 1);
    }

    // Wood grain: thin parallel streaks.
    const streak = this.dark ? 0x140a05 : 0x785028;
    const alpha = this.dark ? 0.18 : 0.06;
    this.graphics.fillStyle(streak, alpha);
    for (let y = 0; y < h; y += GRAIN_SPACING) {
      // Slight jitter for organic feel.
      const jitter = Math.sin(y * 0.13) * 2;
      this.graphics.fillRect(0, y + jitter, w, 1);
    }

    // Soft upper-left light, lower-right shadow.
    const seamAlpha = this.dark ? SEAM_ALPHA_DARK : SEAM_ALPHA_LIGHT;
    const warm = this.dark ? 0xffc88c : 0xffeaa8;
    this.graphics.fillStyle(warm, seamAlpha * 0.7);
    this.graphics.fillCircle(w * 0.2, h * 0.1, w * 0.7);
    const shadow = this.dark ? 0x000000 : 0x503214;
    this.graphics.fillStyle(shadow, seamAlpha);
    this.graphics.fillCircle(w * 0.85, h * 0.9, w * 0.6);
  }

  private drawSplatter(): void {
    const alpha = this.dark ? 0.18 : 0.32;
    for (const [x, y, r, hex] of PAINT_SPLATTER) {
      const c = Display.Color.HexStringToColor(hex).color;
      this.graphics.fillStyle(c, alpha);
      this.graphics.fillCircle(x, y, r);
    }
  }
}

export function workbenchSceneKey(): string {
  return 'Workbench';
}

// For consumers that still import the original name.
export const boundsHint = { width: layout.canvasWidth, height: layout.canvasHeight };
