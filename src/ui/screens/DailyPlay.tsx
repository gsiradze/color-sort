import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { dailyStarsFromMoves, generateDaily } from '../../game/domain/daily';
import { PAINT_PALETTE } from '../../game/domain/palette';
import type { LevelState } from '../../game/domain/types';
import type { SavedGameState } from '../../storage/gameState';
import { trackEvent } from '../../telemetry/analytics';
import { Header, IconButton } from '../components/Header';
import { HDIcon } from '../components/HDIcon';
import { LevelCompleteModal } from '../components/LevelCompleteModal';
import { MonoLabel } from '../components/MonoLabel';
import { PaintCan } from '../components/PaintCan';
import { StarRow } from '../components/StarRow';
import { usePourSession } from '../hooks/usePourSession';

const SOLVE_HOLD_MS = 1500;

interface DailyPlayProps {
  readonly dayKey: string;
  readonly state: SavedGameState;
  readonly onBack: () => void;
  readonly onDailySolved: (dayKey: string, moves: number) => void;
}

function hexFor(id: number): string {
  return PAINT_PALETTE[id]?.hex ?? '#000';
}

function colorsAsHex(state: LevelState): string[][] {
  return state.map(can => can.map(c => hexFor(c)));
}

export function DailyPlay({ dayKey, state, onBack, onDailySolved }: DailyPlayProps) {
  const level = useMemo(() => generateDaily(dayKey), [dayKey]);
  const session = usePourSession(level);
  const [modalVisible, setModalVisible] = useState(false);
  const solveTimer = useRef<number | null>(null);
  const progress = state.daily[dayKey];

  useEffect(() => setModalVisible(false), [dayKey]);

  useEffect(() => {
    if (!session.solved) return;
    onDailySolved(dayKey, session.moves);
    trackEvent({ kind: 'daily_solved', dayKey, moves: session.moves });
    if (solveTimer.current !== null) window.clearTimeout(solveTimer.current);
    solveTimer.current = window.setTimeout(() => setModalVisible(true), SOLVE_HOLD_MS);
    return () => {
      if (solveTimer.current !== null) window.clearTimeout(solveTimer.current);
    };
  }, [session.solved, session.moves, dayKey, onDailySolved]);

  const handleReset = useCallback(() => session.reset(), [session]);

  const canColors = colorsAsHex(session.state);
  const totalCans = session.state.length;
  const rows = totalCans <= 5 ? 1 : 2;
  const perRow = Math.ceil(totalCans / rows);
  const canSize: 'sm' | 'md' | 'lg' = totalCans <= 4 ? 'lg' : totalCans <= 8 ? 'md' : 'sm';

  return (
    <main className="workbench-surface relative h-screen w-full overflow-hidden pt-safe pb-safe">
      <Header
        left={
          <IconButton label="Back" onClick={onBack}>
            <HDIcon name="back" size={22} stroke="var(--ps-ink)" />
          </IconButton>
        }
        center={
          <div className="flex flex-col items-center leading-[1.1]">
            <span
              className="font-serif"
              style={{ fontSize: 20, fontWeight: 600, color: 'var(--ps-ink)' }}
            >
              Daily
            </span>
            <MonoLabel size={9}>{dayKey}</MonoLabel>
          </div>
        }
        right={
          <span
            className="font-serif tabular-nums"
            style={{ fontSize: 13, color: 'var(--ps-ink-mute)' }}
          >
            {session.moves} moves
          </span>
        }
      />

      <div className="flex justify-center relative" style={{ marginTop: -4, marginBottom: 6 }}>
        <div
          className="inline-flex items-center gap-1.5"
          style={{
            padding: '5px 12px',
            borderRadius: 999,
            background: 'rgba(255,248,232,0.5)',
            border: '1.5px solid var(--ps-rule)',
          }}
        >
          <StarRow earned={progress?.stars ?? 0} size={13} />
          <MonoLabel size={10}>
            {progress ? `best ${progress.bestMoves}` : 'first try'}
          </MonoLabel>
        </div>
      </div>

      <section
        className="relative flex items-center justify-center"
        style={{ position: 'absolute', top: 160, bottom: 110, left: 10, right: 10 }}
      >
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))`,
            gap: '16px 18px',
            placeItems: 'center',
            width: '100%',
          }}
        >
          {session.state.map((can, i) => (
            <PaintCan
              key={i}
              size={canSize}
              colors={canColors[i]}
              empty={can.length === 0}
              selected={session.selected === i}
              shake={session.shake === i}
              celebrate={session.solved}
              onClick={() => session.handleTap(i)}
              ariaLabel={`Can ${i + 1}`}
            />
          ))}
        </div>
      </section>

      <footer
        className="absolute left-4 right-4"
        style={{ bottom: 'max(20px, env(safe-area-inset-bottom))' }}
      >
        <div
          className="flex justify-between items-center"
          style={{
            padding: '12px 10px',
            background: 'var(--ps-paper-translucent)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            borderRadius: 22,
            border: '1.5px solid var(--ps-rule)',
            boxShadow: 'var(--ps-shadow-warm)',
          }}
        >
          <FooterButton
            label="Undo"
            icon={<HDIcon name="undo" size={24} stroke="var(--ps-ink)" />}
            disabled={!session.canUndo || session.solved}
            onClick={session.undo}
          />
          <FooterButton
            label="Reset"
            icon={<HDIcon name="reset" size={24} stroke="var(--ps-ink)" />}
            disabled={session.moves === 0}
            onClick={handleReset}
          />
        </div>
      </footer>

      {modalVisible ? (
        <LevelCompleteModal
          moves={session.moves}
          bestMoves={progress?.bestMoves ?? null}
          stars={dailyStarsFromMoves(session.moves)}
          hasNext={false}
          onNext={onBack}
          onReplay={() => {
            setModalVisible(false);
            session.reset();
          }}
          onLevels={onBack}
        />
      ) : null}
    </main>
  );
}

interface FooterButtonProps {
  readonly label: string;
  readonly icon: React.ReactNode;
  readonly onClick: () => void;
  readonly disabled?: boolean;
}

function FooterButton({ label, icon, onClick, disabled }: FooterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex flex-col items-center gap-1 active:scale-[0.95] transition-transform disabled:opacity-35"
      style={{ padding: '4px 18px', background: 'transparent', border: 'none' }}
    >
      {icon}
      <MonoLabel size={10}>{label}</MonoLabel>
    </button>
  );
}
