import { PAINT_PALETTE } from '../../game/domain/palette';
import { LEVEL_COUNT } from '../../game/domain/levels';
import { tierForLevel } from '../../game/domain/tiers';
import { BobrCameo } from '../components/BobrCameo';
import { HDIcon } from '../components/HDIcon';
import { MonoLabel } from '../components/MonoLabel';
import { PaintCan } from '../components/PaintCan';
import { StreakBadge } from '../components/StreakBadge';
import { Wordmark } from '../components/Wordmark';

interface MainMenuProps {
  readonly currentLevel: number;
  readonly streakDays: number;
  readonly todayUnplayed: boolean;
  readonly completed: number;
  readonly onPlay: () => void;
  readonly onDaily: () => void;
  readonly onLevels: () => void;
  readonly onSettings: () => void;
}

export function MainMenu({
  currentLevel,
  streakDays,
  todayUnplayed,
  completed,
  onPlay,
  onDaily,
  onLevels,
  onSettings,
}: MainMenuProps) {
  const tier = tierForLevel(currentLevel);
  const p = PAINT_PALETTE;
  return (
    <main className="workbench-surface relative h-screen w-full overflow-hidden pt-safe pb-safe">
      <div className="absolute flex justify-between items-center" style={{ top: 14, left: 20, right: 20 }}>
        <MonoLabel size={10}>Studio of Three</MonoLabel>
        {streakDays > 0 ? <StreakBadge days={streakDays} /> : <span />}
      </div>
      <button
        type="button"
        onClick={onSettings}
        aria-label="Settings"
        className="absolute active:scale-[0.95] transition-transform"
        style={{ top: 52, right: 20, background: 'transparent', border: 'none', padding: 6 }}
      >
        <HDIcon name="gear" size={26} stroke="var(--ps-ink)" />
      </button>

      <div className="absolute text-center" style={{ top: 100, left: 0, right: 0 }}>
        <MonoLabel size={11}>A Color-Sort Puzzle</MonoLabel>
        <div style={{ marginTop: 8 }}>
          <Wordmark size={68} />
        </div>
      </div>

      <div
        className="absolute flex justify-center items-end"
        style={{ top: 240, left: 0, right: 0, gap: 14, height: 240, animation: 'homeBeaverHop 900ms var(--ease-pop) both' }}
      >
        <div style={{ transform: 'translateY(18px)' }}>
          <PaintCan size="md" colors={[p[0]!.hex, p[0]!.hex]} />
        </div>
        <BobrCameo size={180} pose="hero" cheering={false} />
        <div style={{ transform: 'translateY(24px)' }}>
          <PaintCan size="md" colors={[p[5]!.hex, p[5]!.hex, p[5]!.hex]} />
        </div>
      </div>

      <div
        className="absolute"
        style={{
          top: 478,
          left: 24,
          right: 24,
          height: 10,
          background: 'linear-gradient(180deg, var(--ps-bg-walnut) 0%, var(--ps-bg-walnut-deep) 100%)',
          borderRadius: 3,
          boxShadow: '0 4px 10px rgba(60,40,20,0.35), inset 0 1px 0 rgba(255,220,180,0.2)',
        }}
      />

      <div className="absolute" style={{ bottom: 'max(100px, env(safe-area-inset-bottom) + 76px)', left: 28, right: 28 }}>
        <button
          type="button"
          onClick={onPlay}
          className="ps-pulse-play w-full flex items-center justify-between font-serif active:scale-[0.99] transition-transform"
          style={{
            padding: '20px 22px',
            background: '#2a2722',
            color: 'var(--ps-paper)',
            border: 'none',
            borderRadius: 16,
            fontSize: 19,
            fontWeight: 600,
            boxShadow: '0 8px 18px rgba(30,15,5,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
          }}
        >
          <span>{currentLevel > 1 ? 'Continue' : 'Play'}</span>
          <span className="font-mono" style={{ fontSize: 11, color: 'var(--paint-gold-soft)', letterSpacing: 1 }}>
            LEVEL {currentLevel} →
          </span>
        </button>

        <div className="flex gap-2.5 mt-2.5">
          <button
            type="button"
            onClick={onDaily}
            className="relative flex-1 font-serif active:scale-[0.98] transition-transform"
            aria-label={todayUnplayed ? 'Daily — today unplayed' : 'Daily'}
            style={{
              padding: '16px',
              background: 'rgba(255,248,232,0.7)',
              color: 'var(--ps-ink)',
              border: '1.5px solid var(--ps-rule)',
              borderRadius: 16,
              fontSize: 16,
              fontWeight: 500,
            }}
          >
            Daily
            {todayUnplayed ? (
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: 10,
                  right: 12,
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  background: 'var(--paint-gold)',
                  boxShadow: '0 0 0 2px rgba(255,248,232,0.95)',
                }}
              />
            ) : null}
          </button>
          <button
            type="button"
            onClick={onLevels}
            className="flex-1 font-serif active:scale-[0.98] transition-transform"
            style={{
              padding: '16px',
              background: 'rgba(255,248,232,0.7)',
              color: 'var(--ps-ink)',
              border: '1.5px solid var(--ps-rule)',
              borderRadius: 16,
              fontSize: 16,
              fontWeight: 500,
            }}
          >
            Levels
          </button>
        </div>
        <div className="text-center" style={{ marginTop: 14 }}>
          <MonoLabel size={10}>
            {tier.label} · {completed} / {LEVEL_COUNT} solved
          </MonoLabel>
        </div>
      </div>

      <div className="absolute" style={{ bottom: 20, left: 0, right: 0, textAlign: 'center' }}>
        <MonoLabel size={10} color="var(--ps-ink-fade)">
          Studio of Three · 2026
        </MonoLabel>
      </div>
    </main>
  );
}
