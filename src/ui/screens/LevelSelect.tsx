import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { LEVEL_COUNT } from '../../game/domain/levels';
import { TIERS, tierForLevel, type Tier } from '../../game/domain/tiers';
import type { SavedGameState, StoredLevelProgress } from '../../storage/gameState';
import { isLevelUnlocked } from '../../storage/gameState';
import { Header, IconButton } from '../components/Header';
import { HDIcon } from '../components/HDIcon';
import { MonoLabel } from '../components/MonoLabel';
import { StarRow } from '../components/StarRow';

interface LevelSelectProps {
  readonly state: SavedGameState;
  readonly onBack: () => void;
  readonly onPick: (levelId: number) => void;
}

interface Cell {
  readonly n: number;
  readonly locked: boolean;
  readonly progress: StoredLevelProgress | undefined;
  readonly current: boolean;
}

export function LevelSelect({ state, onBack, onPick }: LevelSelectProps) {
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const currentTier = tierForLevel(state.currentLevel);
  const totalDone = Object.keys(state.progress).length;

  return (
    <main className="workbench-surface relative h-screen w-full overflow-hidden pt-safe flex flex-col">
      <Header
        left={
          <IconButton label="Back" onClick={onBack}>
            <HDIcon name="back" size={22} stroke="var(--ps-ink)" />
          </IconButton>
        }
        center={
          <div
            className="font-serif"
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: 'var(--ps-ink)',
              fontVariationSettings: '"SOFT" 100, "WONK" 1',
              letterSpacing: '-0.01em',
            }}
          >
            Levels
          </div>
        }
      />

      <div
        className="flex justify-between items-baseline"
        style={{ padding: '0 20px 6px' }}
      >
        <MonoLabel size={10}>{currentTier.label}</MonoLabel>
        <MonoLabel size={10} color="var(--paint-gold-deep)">
          {totalDone} / {LEVEL_COUNT} solved
        </MonoLabel>
      </div>

      <div
        className="flex-1 overflow-y-auto"
        style={{ padding: '4px 16px 40px' }}
      >
        {TIERS.map(tier => (
          <TierSection
            key={tier.id}
            tier={tier}
            state={state}
            onPick={onPick}
            onLockedTap={() =>
              showToast(
                `Finish level ${state.currentLevel} to open ${tier.label}.`,
              )
            }
          />
        ))}
      </div>

      {toast ? (
        <div
          role="status"
          className="absolute left-4 right-4 flex justify-center"
          style={{ bottom: 20 }}
        >
          <div
            className="font-sans"
            style={{
              background: '#2a2722',
              color: 'var(--ps-paper)',
              padding: '10px 14px',
              borderRadius: 12,
              boxShadow: '0 6px 14px rgba(30,15,5,0.35)',
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            {toast}
          </div>
        </div>
      ) : null}
    </main>
  );
}

interface TierSectionProps {
  readonly tier: Tier;
  readonly state: SavedGameState;
  readonly onPick: (n: number) => void;
  readonly onLockedTap: () => void;
}

function TierSection({ tier, state, onPick, onLockedTap }: TierSectionProps) {
  const cells: Cell[] = [];
  for (let n = tier.firstLevel; n <= tier.lastLevel; n++) {
    cells.push({
      n,
      locked: !isLevelUnlocked(state, n, LEVEL_COUNT),
      progress: state.progress[String(n)],
      current: n === state.currentLevel,
    });
  }
  const completed = cells.filter(c => c.progress).length;
  const tierLocked = cells.every(c => c.locked);

  return (
    <section style={{ marginBottom: 22 }}>
      <div style={{ padding: '16px 4px 8px' }}>
        <div className="flex items-baseline justify-between gap-3">
          <h3
            className="font-serif m-0"
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: tierLocked ? 'var(--ps-ink-fade)' : 'var(--ps-ink)',
              lineHeight: 1,
              fontVariationSettings: '"SOFT" 100, "WONK" 1',
              letterSpacing: '-0.02em',
            }}
          >
            {tier.label}
          </h3>
          {tierLocked ? (
            <div
              className="inline-flex items-center gap-1.5"
              style={{
                padding: '4px 8px',
                borderRadius: 999,
                border: '1px solid var(--ps-rule)',
                background: 'rgba(255,248,232,0.3)',
              }}
            >
              <HDIcon name="lock" size={10} stroke="var(--ps-ink-mute)" strokeWidth={1.6} />
              <MonoLabel size={9} color="var(--ps-ink-mute)">
                opens at {tier.firstLevel}
              </MonoLabel>
            </div>
          ) : (
            <MonoLabel size={10} color="var(--paint-gold-deep)">
              {completed}/{cells.length}
            </MonoLabel>
          )}
        </div>
        {!tierLocked ? (
          <>
            <div
              className="font-serif italic"
              style={{
                marginTop: 4,
                fontSize: 13,
                color: 'var(--ps-ink-mute)',
                lineHeight: 1.45,
              }}
            >
              {tier.flavor}
            </div>
            {/* Progress strip — one thin bar per level, colour-coded. */}
            <div className="flex" style={{ gap: 2, marginTop: 10 }}>
              {cells.map(c => (
                <div
                  key={c.n}
                  aria-hidden="true"
                  style={{
                    flex: 1,
                    height: 4,
                    borderRadius: 2,
                    background: pipColor(c),
                    transition: 'background 200ms ease-out',
                  }}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      {tierLocked ? (
        <div
          className="grid grid-cols-4 gap-2"
          style={{ marginTop: 4, opacity: 0.5 }}
          aria-hidden="true"
        >
          {[0, 1, 2, 3].map(i => (
            <div
              key={i}
              style={{
                aspectRatio: '1',
                borderRadius: 12,
                background: 'rgba(255,248,232,0.2)',
                border: '1.5px dashed var(--ps-rule)',
              }}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {cells.map(c => (
            <LevelTile key={c.n} cell={c} onTap={() => onPick(c.n)} onLockedTap={onLockedTap} />
          ))}
        </div>
      )}
    </section>
  );
}

function pipColor(c: Cell): string {
  if (c.current) return 'var(--paint-gold)';
  if (!c.progress) return c.locked ? 'rgba(42,39,34,0.12)' : 'var(--paint-gold-faint)';
  if (c.progress.stars === 3) return 'var(--paint-gold)';
  return 'var(--paint-gold-soft)';
}

interface LevelTileProps {
  readonly cell: Cell;
  readonly onTap: () => void;
  readonly onLockedTap: () => void;
}

const tileBase: CSSProperties = {
  position: 'relative',
  aspectRatio: '1',
  borderRadius: 12,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  cursor: 'pointer',
  userSelect: 'none',
  transition: 'transform 150ms ease-out, box-shadow 200ms ease-out',
};

function LevelTile({ cell, onTap, onLockedTap }: LevelTileProps) {
  if (cell.locked) {
    return (
      <button
        type="button"
        onClick={onLockedTap}
        aria-label={`Level ${cell.n} locked`}
        className="active:scale-[0.97]"
        style={{
          ...tileBase,
          background: 'rgba(255,248,232,0.2)',
          border: '1.5px dashed var(--ps-rule)',
          color: 'var(--ps-ink-fade)',
          boxShadow: 'none',
        }}
      >
        <HDIcon name="lock" size={14} stroke="var(--ps-ink-mute)" strokeWidth={1.6} />
      </button>
    );
  }

  if (cell.current) {
    return (
      <button
        type="button"
        onClick={onTap}
        aria-label={`Play current level ${cell.n}`}
        className="active:scale-[0.97]"
        style={{
          ...tileBase,
          background: 'rgba(255,248,232,0.85)',
          border: '2px solid var(--paint-gold)',
          boxShadow:
            '0 4px 10px rgba(60,40,20,0.15), 0 0 0 4px rgba(212,169,97,0.18)',
          color: 'var(--ps-ink)',
          animation: 'ps-tile-pulse 2600ms ease-in-out infinite',
        }}
      >
        <span
          className="font-serif tabular-nums"
          style={{
            fontSize: 19,
            fontWeight: 700,
            lineHeight: 1,
            fontVariationSettings: '"SOFT" 100, "WONK" 1',
          }}
        >
          {cell.n}
        </span>
        <MonoLabel size={8} color="var(--paint-gold-deep)">
          here
        </MonoLabel>
      </button>
    );
  }

  if (!cell.progress) {
    return (
      <button
        type="button"
        onClick={onTap}
        aria-label={`Play level ${cell.n}, new`}
        className="active:scale-[0.97]"
        style={{
          ...tileBase,
          background: 'rgba(255,248,232,0.6)',
          border: '1.5px dashed var(--paint-gold-soft)',
          color: 'var(--ps-ink)',
          boxShadow: '0 2px 4px rgba(60,40,20,0.08)',
        }}
      >
        <span
          className="font-serif tabular-nums"
          style={{
            fontSize: 18,
            fontWeight: 700,
            lineHeight: 1,
            fontVariationSettings: '"SOFT" 100, "WONK" 1',
          }}
        >
          {cell.n}
        </span>
        <MonoLabel size={8} color="var(--paint-gold-deep)">
          new
        </MonoLabel>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label={`Play level ${cell.n}, ${cell.progress.stars} stars`}
      className="active:scale-[0.97]"
      style={{
        ...tileBase,
        background: 'rgba(255,248,232,0.72)',
        border: '1.5px solid var(--ps-rule)',
        color: 'var(--ps-ink)',
        boxShadow: '0 2px 4px rgba(60,40,20,0.08)',
      }}
    >
      <span
        className="font-serif tabular-nums"
        style={{
          fontSize: 18,
          fontWeight: 700,
          lineHeight: 1,
          fontVariationSettings: '"SOFT" 100, "WONK" 1',
        }}
      >
        {cell.n}
      </span>
      <StarRow earned={cell.progress.stars} size={9} gap={2} />
    </button>
  );
}
