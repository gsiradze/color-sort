import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LEVEL_COUNT, requireLevel } from '../../game/domain/levels';
import { PAINT_PALETTE } from '../../game/domain/palette';
import { getHint } from '../../game/domain/solver';
import { computeStars } from '../../game/domain/stars';
import { tierForLevel } from '../../game/domain/tiers';
import { adProvider } from '../../storage/ads';
import type { SavedGameState } from '../../storage/gameState';
import { trackEvent } from '../../telemetry/analytics';
import { BobrCameo } from '../components/BobrCameo';
import { Header, IconButton } from '../components/Header';
import { HDIcon } from '../components/HDIcon';
import { LevelCompleteModal } from '../components/LevelCompleteModal';
import { MonoLabel } from '../components/MonoLabel';
import { PaintCan } from '../components/PaintCan';
import { StarRow } from '../components/StarRow';
import { usePourSession } from '../hooks/usePourSession';
import type { LevelState } from '../../game/domain/types';

const SOLVE_HOLD_MS = 1500;
const HINT_HOLD_MS = 5000;

interface PlayScreenProps {
  readonly levelId: number;
  readonly state: SavedGameState;
  readonly onBack: () => void;
  readonly onLevelSelect: () => void;
  readonly onSolved: (levelId: number, moves: number, optimalMoves: number) => void;
  readonly onCurrentLevel: (levelId: number) => void;
}

function hexFor(id: number): string {
  return PAINT_PALETTE[id]?.hex ?? '#000';
}

function colorsAsHex(state: LevelState): string[][] {
  return state.map(can => can.map(c => hexFor(c)));
}

export function PlayScreen({
  levelId,
  state: gameState,
  onBack,
  onLevelSelect,
  onSolved,
  onCurrentLevel,
}: PlayScreenProps) {
  const level = useMemo(() => requireLevel(levelId), [levelId]);
  const tier = tierForLevel(levelId);
  const session = usePourSession(level);

  const [modalVisible, setModalVisible] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [hintBusy, setHintBusy] = useState(false);
  const [hintNote, setHintNote] = useState<string | null>(null);
  const [hint, setHint] = useState<{ from: number; to: number } | null>(null);
  const solveTimer = useRef<number | null>(null);
  const hintTimer = useRef<number | null>(null);

  const progress = gameState.progress[String(levelId)];
  const earnedStars = progress?.stars ?? 0;
  const currentStars = session.solved ? computeStars(session.moves, level.optimalMoves) : 0;

  useEffect(() => {
    setModalVisible(false);
    setResetConfirm(false);
    setHintNote(null);
    setHint(null);
    if (solveTimer.current !== null) {
      window.clearTimeout(solveTimer.current);
      solveTimer.current = null;
    }
    if (hintTimer.current !== null) {
      window.clearTimeout(hintTimer.current);
      hintTimer.current = null;
    }
  }, [levelId]);

  // Clear the hint as soon as the player makes a move — it served its purpose.
  useEffect(() => {
    if (session.moves === 0) return;
    setHint(null);
    if (hintTimer.current !== null) {
      window.clearTimeout(hintTimer.current);
      hintTimer.current = null;
    }
  }, [session.moves]);

  useEffect(() => {
    return () => {
      if (solveTimer.current !== null) window.clearTimeout(solveTimer.current);
      if (hintTimer.current !== null) window.clearTimeout(hintTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!session.solved) return;
    // Safety: a reset/level-change can briefly leave session.solved=true with
    // moves=0. Never record a zero-move solve.
    if (session.moves <= 0) return;
    onSolved(levelId, session.moves, level.optimalMoves);
    trackEvent({ kind: 'level_solved', levelId, moves: session.moves });
    if (solveTimer.current !== null) window.clearTimeout(solveTimer.current);
    solveTimer.current = window.setTimeout(() => setModalVisible(true), SOLVE_HOLD_MS);
  }, [session.solved, session.moves, levelId, level.optimalMoves, onSolved]);

  const handleReset = useCallback(() => {
    if (session.moves === 0) return;
    if (!resetConfirm) {
      setResetConfirm(true);
      window.setTimeout(() => setResetConfirm(false), 2200);
      return;
    }
    session.reset();
    setModalVisible(false);
    setResetConfirm(false);
    trackEvent({ kind: 'level_reset', levelId });
  }, [levelId, resetConfirm, session]);

  const flashHintNote = useCallback((msg: string, durationMs = 2200) => {
    setHintNote(msg);
    window.setTimeout(() => setHintNote(prev => (prev === msg ? null : prev)), durationMs);
  }, []);

  const handleHint = useCallback(async () => {
    if (hintBusy || session.solved) return;
    setHintBusy(true);
    setHintNote('Loading hint…');
    try {
      const outcome = await adProvider.showRewardedAd('hint');
      trackEvent({ kind: 'hint_ad', levelId, outcome });
      if (outcome !== 'granted') {
        setHintNote(null);
        flashHintNote('No ad available — try again.');
        return;
      }
      const move = getHint(session.state, level.capacity);
      if (!move) {
        setHintNote(null);
        flashHintNote('Stuck — try reset or undo.');
        return;
      }
      setHintNote(null);
      setHint({ from: move.from, to: move.to });
      if (hintTimer.current !== null) window.clearTimeout(hintTimer.current);
      hintTimer.current = window.setTimeout(() => {
        setHint(null);
        hintTimer.current = null;
      }, HINT_HOLD_MS);
    } finally {
      setHintBusy(false);
    }
  }, [hintBusy, session.solved, session.state, level.capacity, levelId, flashHintNote]);

  const handleNext = useCallback(() => {
    if (levelId >= LEVEL_COUNT) {
      onLevelSelect();
      return;
    }
    onCurrentLevel(levelId + 1);
  }, [levelId, onCurrentLevel, onLevelSelect]);

  const canColors = colorsAsHex(session.state);
  const totalCans = session.state.length;
  // Layout: 1 row if ≤ 5 cans, otherwise 2 rows; scale down for crowded later levels.
  const rows = totalCans <= 5 ? 1 : 2;
  const perRow = Math.ceil(totalCans / rows);
  const canSize: 'sm' | 'md' | 'lg' =
    totalCans <= 4 ? 'lg' : totalCans <= 8 ? 'md' : 'sm';

  return (
    <main className="workbench-surface relative h-screen w-full overflow-hidden pt-safe pb-safe">

      <Header
        left={
          <IconButton label="Back" onClick={onBack}>
            <HDIcon name="back" size={24} stroke="var(--ps-ink)" />
          </IconButton>
        }
        center={
          <div className="flex flex-col items-center leading-[1.1]">
            <span
              className="font-serif text-ps-ink tabular-nums"
              style={{ fontWeight: 600, fontSize: 22, letterSpacing: '-0.01em' }}
            >
              Level {levelId}
            </span>
            <MonoLabel size={9}>
              {tier.label} · stop {tier.stop + 1}
            </MonoLabel>
          </div>
        }
        right={
          <span
            className="font-serif tabular-nums"
            style={{ fontSize: 13, color: 'var(--ps-ink-mute)', fontWeight: 500 }}
          >
            {session.moves} move{session.moves === 1 ? '' : 's'}
          </span>
        }
      />

      <div className="flex justify-center relative" style={{ marginTop: -6, marginBottom: 8 }}>
        <div
          className="inline-flex items-center gap-1.5"
          style={{
            padding: '5px 12px',
            borderRadius: 999,
            background: 'rgba(255,248,232,0.5)',
            border: '1.5px solid var(--ps-rule)',
          }}
        >
          <StarRow earned={earnedStars} size={13} />
          <MonoLabel size={10}>
            {progress ? `best ${progress.bestMoves}` : 'first try'}
          </MonoLabel>
        </div>
      </div>

      <section
        className="relative flex-1 flex items-center justify-center"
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
          {session.state.map((can, i) => {
            const hintActive = hint !== null && (hint.from === i || hint.to === i);
            return (
              <PaintCan
                key={i}
                size={canSize}
                colors={canColors[i]}
                empty={can.length === 0}
                selected={session.selected === i}
                shake={session.shake === i}
                celebrate={session.solved}
                pulse={hintActive}
                onClick={() => session.handleTap(i)}
                ariaLabel={`Can ${i + 1}`}
              />
            );
          })}
        </div>
        <div
          className="absolute pointer-events-auto"
          style={{ left: 6, bottom: -4, zIndex: 3 }}
        >
          <BobrCameo size={72} pose={session.solved ? 'cheer' : 'peek'} cheering={session.solved} />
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
            label={resetConfirm ? 'Tap again' : 'Reset'}
            icon={<HDIcon name="reset" size={24} stroke="var(--ps-ink)" />}
            disabled={session.moves === 0}
            onClick={handleReset}
            highlight={resetConfirm}
          />
          <FooterButton
            label={hintBusy ? '…' : 'Hint'}
            icon={<HDIcon name="hint" size={24} stroke="var(--ps-ink)" />}
            disabled={hintBusy || session.solved}
            onClick={() => void handleHint()}
          />
        </div>
      </footer>

      {hintNote ? (
        <div
          className="absolute left-0 right-0 pointer-events-none flex justify-center"
          style={{ bottom: 110 }}
        >
          <div
            className="font-sans rounded-full"
            style={{
              background: 'rgba(31, 29, 24, 0.92)',
              color: 'var(--ps-paper)',
              padding: '7px 14px',
              fontSize: 12,
            }}
          >
            {hintNote}
          </div>
        </div>
      ) : null}

      {modalVisible ? (
        <LevelCompleteModal
          moves={session.moves}
          bestMoves={progress?.bestMoves ?? null}
          stars={currentStars || 1}
          hasNext={levelId < LEVEL_COUNT}
          onNext={handleNext}
          onReplay={() => {
            setModalVisible(false);
            session.reset();
          }}
          onLevels={onLevelSelect}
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
  readonly highlight?: boolean;
}

function FooterButton({ label, icon, onClick, disabled, highlight }: FooterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex flex-col items-center gap-1 active:scale-[0.95] transition-transform disabled:opacity-35"
      style={{
        padding: '4px 18px',
        background: 'transparent',
        border: 'none',
      }}
    >
      {icon}
      <MonoLabel size={10} color={highlight ? 'var(--paint-gold)' : 'var(--ps-ink-soft)'}>
        {label}
      </MonoLabel>
    </button>
  );
}
