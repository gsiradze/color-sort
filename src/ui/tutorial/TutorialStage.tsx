import { useCallback, useEffect, useRef, useState } from 'react';
import { PAINT_PALETTE } from '../../game/domain/palette';
import { HDIcon } from '../components/HDIcon';
import { MonoLabel } from '../components/MonoLabel';
import { PaintCan } from '../components/PaintCan';

type TutCan = readonly string[];
type TutState = readonly TutCan[];
/* =========================================================================
   Tutorial — interactive, scripted mini-puzzle.
   Spec: design/tutorial.jsx. 2 colours (Terracotta + Deep Teal), 3 cans.
   6 display beats, 8 internal tap steps.
   ========================================================================= */

const TERRA = PAINT_PALETTE[0]!.hex; // Terracotta
const TEAL = PAINT_PALETTE[6]!.hex; // Deep Teal

const STATE_START: TutState = [
  [TEAL, TERRA, TERRA],
  [TEAL, TEAL, TERRA],
  [],
];
const STATE_AFTER_B2: TutState = [
  [TEAL],
  [TEAL, TEAL, TERRA],
  [TERRA, TERRA],
];
const STATE_AFTER_B3: TutState = [
  [TEAL],
  [TEAL, TEAL],
  [TERRA, TERRA, TERRA],
];
const STATE_WIN: TutState = [
  [TEAL, TEAL, TEAL],
  [],
  [TERRA, TERRA, TERRA],
];

const TOTAL_BEATS = 6;

type Action = 'select' | 'pour-valid' | 'pour-invalid';

interface Step {
  readonly beat: number;
  readonly prompt: string;
  readonly flash?: string;
  readonly pulse: number;
  readonly expected: number;
  readonly action: Action;
  readonly state: TutState;
  readonly selected: number | null;
  readonly arrow: { from: { x: number; y: number }; ctrl: { x: number; y: number }; to: { x: number; y: number } };
  readonly vignette: { cx: number; cy: number; rx: number; ry: number };
}

// Can centres roughly (size 'lg' w=92 h=134, gap 32, centred in 390 viewport,
// top=250). Each can center approx: x = 71, 195, 319. y = 317.
// Arrows use design coords — y=640 is bottom caption area, y=385 near can tops.
const VIGN_LEFT = { cx: 25, cy: 42, rx: 28, ry: 22 };
const VIGN_RIGHT = { cx: 78, cy: 42, rx: 30, ry: 22 };
const VIGN_MID = { cx: 50, cy: 42, rx: 42, ry: 24 };

const STEPS: readonly Step[] = [
  {
    beat: 1,
    prompt: 'Tap this can to pick it up.',
    pulse: 0,
    expected: 0,
    action: 'select',
    state: STATE_START,
    selected: null,
    arrow: { from: { x: 125, y: 640 }, ctrl: { x: 95, y: 500 }, to: { x: 82, y: 385 } },
    vignette: VIGN_LEFT,
  },
  {
    beat: 2,
    prompt: 'Now pour into the empty can.',
    flash: 'Nice — only the top colour poured.',
    pulse: 2,
    expected: 2,
    action: 'pour-valid',
    state: STATE_START,
    selected: 0,
    arrow: { from: { x: 265, y: 640 }, ctrl: { x: 305, y: 500 }, to: { x: 318, y: 385 } },
    vignette: VIGN_RIGHT,
  },
  {
    beat: 3,
    prompt: 'Matching tops merge. Tap the middle can.',
    pulse: 1,
    expected: 1,
    action: 'select',
    state: STATE_AFTER_B2,
    selected: null,
    arrow: { from: { x: 195, y: 640 }, ctrl: { x: 195, y: 500 }, to: { x: 195, y: 385 } },
    vignette: VIGN_MID,
  },
  {
    beat: 3,
    prompt: 'Now pour onto the right.',
    flash: 'Matching tops merged.',
    pulse: 2,
    expected: 2,
    action: 'pour-valid',
    state: STATE_AFTER_B2,
    selected: 1,
    arrow: { from: { x: 220, y: 640 }, ctrl: { x: 290, y: 500 }, to: { x: 318, y: 385 } },
    vignette: VIGN_RIGHT,
  },
  {
    beat: 4,
    prompt: 'Try the right can — just to see.',
    pulse: 2,
    expected: 2,
    action: 'select',
    state: STATE_AFTER_B3,
    selected: null,
    arrow: { from: { x: 265, y: 640 }, ctrl: { x: 305, y: 500 }, to: { x: 318, y: 385 } },
    vignette: VIGN_RIGHT,
  },
  {
    beat: 4,
    prompt: 'Now try pouring onto the left.',
    flash: "Tops don't match — no harm done.",
    pulse: 0,
    expected: 0,
    action: 'pour-invalid',
    state: STATE_AFTER_B3,
    selected: 2,
    arrow: { from: { x: 195, y: 640 }, ctrl: { x: 140, y: 500 }, to: { x: 82, y: 385 } },
    vignette: VIGN_LEFT,
  },
  {
    beat: 5,
    prompt: 'Finish it — tap the middle can.',
    pulse: 1,
    expected: 1,
    action: 'select',
    state: STATE_AFTER_B3,
    selected: null,
    arrow: { from: { x: 195, y: 640 }, ctrl: { x: 195, y: 500 }, to: { x: 195, y: 385 } },
    vignette: VIGN_MID,
  },
  {
    beat: 5,
    prompt: 'Pour the teals together.',
    flash: "You're ready.",
    pulse: 0,
    expected: 0,
    action: 'pour-valid',
    state: STATE_AFTER_B3,
    selected: 1,
    arrow: { from: { x: 195, y: 640 }, ctrl: { x: 140, y: 500 }, to: { x: 82, y: 385 } },
    vignette: VIGN_LEFT,
  },
];

type Phase = 'intro' | 'playing' | 'flash' | 'celebrate' | 'complete' | 'skip-confirm';

interface TutorialStageProps {
  readonly onComplete: () => void;
  readonly onSkip: () => void;
}

export function TutorialStage({ onComplete, onSkip }: TutorialStageProps) {
  const [phase, setPhase] = useState<Phase>('intro');
  const [stepIdx, setStepIdx] = useState(0);
  const [cans, setCans] = useState<TutState>(STATE_START);
  const [selected, setSelected] = useState<number | null>(null);
  const [shake, setShake] = useState<number | null>(null);
  const [flashText, setFlashText] = useState<string>('');
  const [wrongStreak, setWrongStreak] = useState(0);
  const [showArrow, setShowArrow] = useState(true);
  const timerRef = useRef<number | null>(null);

  const step = STEPS[stepIdx]!;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  // Sync visual state to the current step whenever we enter 'playing'.
  useEffect(() => {
    if (phase !== 'playing') return;
    setCans(step.state);
    setSelected(step.selected);
    setShowArrow(true);
  }, [phase, step]);

  const advance = useCallback(() => {
    clearTimer();
    if (stepIdx >= STEPS.length - 1) {
      setPhase('celebrate');
      setCans(STATE_WIN);
      setSelected(null);
      timerRef.current = window.setTimeout(() => setPhase('complete'), 1600);
      return;
    }
    setWrongStreak(0);
    setStepIdx(stepIdx + 1);
    setPhase('playing');
  }, [stepIdx, clearTimer]);

  const handleTap = useCallback(
    (idx: number) => {
      if (phase !== 'playing') return;
      const correct = idx === step.expected;
      if (!correct) {
        // Wrong tap: shake it briefly, bump streak.
        setShake(idx);
        window.setTimeout(() => setShake(null), 260);
        setWrongStreak(w => w + 1);
        return;
      }

      setWrongStreak(0);

      if (step.action === 'select') {
        setSelected(step.expected);
        // Auto-advance straight away — next step's `selected` will match.
        window.setTimeout(() => advance(), 220);
        return;
      }

      if (step.action === 'pour-valid') {
        // Apply the pre-computed post-state from the NEXT step, or the win state
        // if this is the last pour step.
        const next = STEPS[stepIdx + 1];
        const resulting = next ? next.state : STATE_WIN;
        setCans(resulting);
        setSelected(null);
        setShowArrow(false);
        if (step.flash) {
          setFlashText(step.flash);
          setPhase('flash');
          timerRef.current = window.setTimeout(() => advance(), 900);
        } else {
          timerRef.current = window.setTimeout(() => advance(), 320);
        }
        return;
      }

      // pour-invalid: shake the target destination; state does not change.
      setShake(step.expected);
      setShowArrow(false);
      window.setTimeout(() => setShake(null), 260);
      setSelected(null);
      if (step.flash) {
        setFlashText(step.flash);
        setPhase('flash');
        timerRef.current = window.setTimeout(() => advance(), 1000);
      } else {
        timerRef.current = window.setTimeout(() => advance(), 320);
      }
    },
    [phase, step, stepIdx, advance],
  );

  const begin = useCallback(() => {
    setPhase('playing');
    setStepIdx(0);
  }, []);

  const skip = useCallback(() => setPhase('skip-confirm'), []);
  const resume = useCallback(() => setPhase(stepIdx === 0 ? 'intro' : 'playing'), [stepIdx]);

  return (
    <main className="workbench-surface relative h-screen w-full overflow-hidden pt-safe pb-safe">
      <MutedHeader />

      <Cans cans={cans} selected={selected} shake={shake} pulseIdx={phase === 'playing' ? step.pulse : -1} wrongHighlight={wrongStreak >= 3} onTap={handleTap} />

      {phase === 'playing' || phase === 'flash' ? (
        <StepPips current={step.beat - 1} total={TOTAL_BEATS} />
      ) : null}

      {(phase === 'playing' || phase === 'flash') && showArrow ? (
        <InkedArrow {...step.arrow} />
      ) : null}

      {phase === 'playing' ? <WarmVignette {...step.vignette} /> : null}

      {phase === 'playing' ? (
        <CaptionCard step={step.beat} total={TOTAL_BEATS} text={step.prompt} />
      ) : null}
      {phase === 'flash' ? (
        <CaptionCard step={step.beat} total={TOTAL_BEATS} text={flashText} italic />
      ) : null}

      {phase === 'playing' || phase === 'flash' ? (
        <SkipLink onClick={skip} />
      ) : null}

      {phase === 'celebrate' ? <GoldWash /> : null}

      {phase === 'intro' ? <IntroCard onBegin={begin} onSkip={skip} /> : null}
      {phase === 'complete' ? <CompletionCard onStart={onComplete} /> : null}
      {phase === 'skip-confirm' ? (
        <SkipConfirm onKeep={resume} onCommit={onSkip} />
      ) : null}
    </main>
  );
}

/* ─────────────────────────────────────────────────────────────── pieces ── */

function MutedHeader() {
  return (
    <div
      className="absolute flex items-center justify-between"
      style={{ top: 14, left: 24, right: 24, opacity: 0.45, zIndex: 5 }}
    >
      <HDIcon name="back" size={24} stroke="var(--ps-ink)" />
      <div
        className="font-serif"
        style={{ fontSize: 20, fontWeight: 600, color: 'var(--ps-ink)' }}
      >
        Getting started
      </div>
      <div style={{ width: 24 }} />
    </div>
  );
}

interface CansProps {
  readonly cans: TutState;
  readonly selected: number | null;
  readonly shake: number | null;
  readonly pulseIdx: number;
  readonly wrongHighlight: boolean;
  readonly onTap: (i: number) => void;
}

function Cans({ cans, selected, shake, pulseIdx, wrongHighlight, onTap }: CansProps) {
  return (
    <div
      className="absolute flex justify-center items-end"
      style={{ top: 180, left: 0, right: 0, gap: 32, zIndex: 6 }}
    >
      {cans.map((c, i) => (
        <div
          key={i}
          style={{
            // Brighten the ring by nudging box-shadow radius when the user
            // has been wrong 3 times in a row.
            filter: wrongHighlight && i === pulseIdx ? 'drop-shadow(0 0 8px rgba(212,169,97,0.7))' : undefined,
          }}
        >
          <PaintCan
            size="lg"
            colors={c}
            empty={c.length === 0}
            selected={selected === i}
            shake={shake === i}
            pulse={pulseIdx === i}
            onClick={() => onTap(i)}
            ariaLabel={`Tutorial can ${i + 1}`}
          />
        </div>
      ))}
    </div>
  );
}

interface StepPipsProps {
  readonly current: number;
  readonly total: number;
}

function StepPips({ current, total }: StepPipsProps) {
  return (
    <div
      className="absolute flex"
      style={{ top: 118, left: '50%', transform: 'translateX(-50%)', gap: 6, zIndex: 22 }}
    >
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          style={{
            width: i === current ? 22 : 8,
            height: 4,
            borderRadius: 2,
            background:
              i <= current ? 'var(--paint-gold)' : 'rgba(42,39,34,0.22)',
            transition: 'width 200ms ease-out, background 200ms ease-out',
          }}
        />
      ))}
    </div>
  );
}

interface InkedArrowProps {
  readonly from: { x: number; y: number };
  readonly ctrl: { x: number; y: number };
  readonly to: { x: number; y: number };
}

function InkedArrow({ from, ctrl, to }: InkedArrowProps) {
  const d = `M ${from.x} ${from.y} Q ${ctrl.x} ${ctrl.y} ${to.x} ${to.y}`;
  const dx = to.x - ctrl.x;
  const dy = to.y - ctrl.y;
  const ang = Math.atan2(dy, dx);
  const head = 12;
  const ax1 = to.x - head * Math.cos(ang - 0.45);
  const ay1 = to.y - head * Math.sin(ang - 0.45);
  const ax2 = to.x - head * Math.cos(ang + 0.55);
  const ay2 = to.y - head * Math.sin(ang + 0.55);
  return (
    <svg
      viewBox="0 0 390 844"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 18, animation: 'ps-arrow-in 300ms ease-out both' }}
      aria-hidden="true"
    >
      <path d={d} stroke="var(--ps-ink)" strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path
        d={d}
        stroke="var(--ps-ink)"
        strokeWidth={0.8}
        fill="none"
        strokeLinecap="round"
        opacity={0.35}
        transform="translate(0.8,0.4)"
      />
      <path
        d={`M ${to.x} ${to.y} L ${ax1.toFixed(1)} ${ay1.toFixed(1)}`}
        stroke="var(--ps-ink)"
        strokeWidth={2.2}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M ${to.x} ${to.y} L ${ax2.toFixed(1)} ${ay2.toFixed(1)}`}
        stroke="var(--ps-ink)"
        strokeWidth={2.2}
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface WarmVignetteProps {
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
  readonly opacity?: number;
}

function WarmVignette({ cx, cy, rx, ry, opacity = 0.55 }: WarmVignetteProps) {
  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        zIndex: 10,
        background: `radial-gradient(ellipse ${rx}% ${ry}% at ${cx}% ${cy}%, transparent 0%, transparent 55%, rgba(45, 28, 14, ${opacity}) 100%)`,
        transition: 'background 400ms ease-in-out',
      }}
      aria-hidden="true"
    />
  );
}

interface CaptionCardProps {
  readonly step: number;
  readonly total: number;
  readonly text: string;
  readonly italic?: boolean;
}

function CaptionCard({ step, total, text, italic }: CaptionCardProps) {
  return (
    <div
      className="absolute"
      style={{
        left: 28,
        right: 28,
        bottom: 96,
        background: 'var(--ps-paper)',
        borderRadius: 18,
        padding: '20px 22px 22px',
        boxShadow: '0 14px 28px rgba(30,15,5,0.35), 0 2px 4px rgba(30,15,5,0.15)',
        border: '1px solid rgba(42,39,34,0.08)',
        zIndex: 20,
        animation: 'ps-caption-in 240ms ease-out both',
      }}
    >
      <div className="flex items-center justify-between" style={{ marginBottom: 8 }}>
        <MonoLabel size={10} style={{ background: 'rgba(176,136,66,0.14)', padding: '3px 8px', borderRadius: 10 }}>
          Step {step} / {total}
        </MonoLabel>
        <MonoLabel size={10} color="var(--ps-ink-fade)">
          Tutorial
        </MonoLabel>
      </div>
      <div
        className="font-serif"
        style={{
          fontSize: 22,
          fontWeight: italic ? 500 : 600,
          fontStyle: italic ? 'italic' : 'normal',
          color: italic ? 'var(--paint-gold)' : 'var(--ps-ink)',
          lineHeight: 1.25,
          letterSpacing: '-0.01em',
        }}
      >
        {text}
      </div>
    </div>
  );
}

function SkipLink({ onClick }: { readonly onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute"
      style={{
        bottom: 40,
        right: 24,
        zIndex: 21,
        background: 'transparent',
        border: 'none',
        padding: '6px 4px',
      }}
    >
      <MonoLabel size={10} color="rgba(237, 230, 216, 0.85)" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>
        skip tutorial
      </MonoLabel>
    </button>
  );
}

function GoldWash() {
  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        zIndex: 9,
        background:
          'radial-gradient(ellipse 70% 50% at 50% 48%, rgba(212,169,97,0.22), transparent 65%)',
        animation: 'ps-gold-wash-in 500ms ease-out both',
      }}
      aria-hidden="true"
    />
  );
}

interface IntroCardProps {
  readonly onBegin: () => void;
  readonly onSkip: () => void;
}

function IntroCard({ onBegin, onSkip }: IntroCardProps) {
  return (
    <>
      <BackdropCans />
      <Scrim opacity={0.45} />
      <div
        className="absolute ps-modal-rise"
        style={{
          left: 24,
          right: 24,
          bottom: 36,
          background: 'linear-gradient(180deg, #f4ecda 0%, #e6d7b5 100%)',
          borderRadius: 22,
          padding: '28px 26px 24px',
          boxShadow: '0 16px 40px rgba(30,15,5,0.45)',
          zIndex: 20,
        }}
      >
        <MonoLabel size={10}>Tutorial</MonoLabel>
        <h2
          className="font-serif"
          style={{
            fontSize: 32,
            fontWeight: 500,
            color: '#2a2722',
            margin: '4px 0 6px',
            letterSpacing: '-0.02em',
            lineHeight: 1.1,
          }}
        >
          Learn in 30 seconds.
        </h2>
        <div style={{ fontSize: 14, color: '#4a4239', lineHeight: 1.55, marginBottom: 20 }}>
          You'll pour a few colours together. Nothing to lose — no timer, no score. Tap a can, then tap another.
        </div>
        <button
          type="button"
          onClick={onBegin}
          className="w-full font-serif active:scale-[0.98] transition-transform"
          style={{
            padding: 16,
            background: '#2a2722',
            color: '#ede6d8',
            border: 'none',
            borderRadius: 14,
            fontSize: 17,
            fontWeight: 600,
            boxShadow: '0 6px 14px rgba(30,15,5,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          Begin
          <HDIcon name="chev" size={16} stroke="#ede6d8" strokeWidth={2} />
        </button>
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <button
            type="button"
            onClick={onSkip}
            style={{ background: 'transparent', border: 'none', padding: 6 }}
          >
            <MonoLabel size={10} style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>
              skip and play
            </MonoLabel>
          </button>
        </div>
      </div>
    </>
  );
}

function BackdropCans() {
  return (
    <div
      className="absolute flex justify-center items-end"
      style={{ top: 230, left: 0, right: 0, gap: 32, opacity: 0.5, zIndex: 6 }}
      aria-hidden="true"
    >
      <PaintCan size="lg" colors={STATE_START[0]} />
      <PaintCan size="lg" colors={STATE_START[1]} />
      <PaintCan size="lg" empty />
    </div>
  );
}

function Scrim({ opacity = 0.45 }: { readonly opacity?: number }) {
  return (
    <div
      className="absolute inset-0"
      style={{ background: `rgba(45, 28, 14, ${opacity})`, zIndex: 10 }}
      aria-hidden="true"
    />
  );
}

interface CompletionCardProps {
  readonly onStart: () => void;
}

function CompletionCard({ onStart }: CompletionCardProps) {
  return (
    <>
      <div
        className="absolute flex justify-center items-end"
        style={{ top: 180, left: 0, right: 0, gap: 28, opacity: 0.55, zIndex: 6 }}
        aria-hidden="true"
      >
        <PaintCan size="md" colors={STATE_WIN[0]} />
        <PaintCan size="md" empty />
        <PaintCan size="md" colors={STATE_WIN[2]} />
      </div>
      <GoldWash />
      <Scrim opacity={0.42} />
      <div
        className="absolute ps-modal-rise"
        style={{
          left: 24,
          right: 24,
          bottom: 36,
          background: 'linear-gradient(180deg, #f4ecda 0%, #e6d7b5 100%)',
          borderRadius: 22,
          padding: '30px 26px 26px',
          boxShadow: '0 16px 40px rgba(30,15,5,0.45)',
          textAlign: 'center',
          zIndex: 20,
        }}
      >
        <MonoLabel size={10}>Tutorial complete</MonoLabel>
        <h2
          className="font-serif"
          style={{
            fontSize: 34,
            fontWeight: 500,
            color: '#2a2722',
            margin: '6px 0 8px',
            letterSpacing: '-0.02em',
            lineHeight: 1.05,
          }}
        >
          You know how to{' '}
          <span style={{ color: 'var(--paint-gold)', fontStyle: 'italic' }}>sort</span>.
        </h2>
        <div style={{ fontSize: 14, color: '#4a4239', lineHeight: 1.55, marginBottom: 22 }}>
          The first few levels are easy. Take your time.
        </div>
        <button
          type="button"
          onClick={onStart}
          className="w-full font-serif active:scale-[0.98] transition-transform"
          style={{
            padding: '16px 22px',
            background: '#2a2722',
            color: '#ede6d8',
            border: 'none',
            borderRadius: 14,
            fontSize: 17,
            fontWeight: 600,
            boxShadow: '0 6px 14px rgba(30,15,5,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>Start Level 1</span>
          <HDIcon name="chev" size={16} stroke="var(--paint-gold-soft)" strokeWidth={2} />
        </button>
      </div>
    </>
  );
}

interface SkipConfirmProps {
  readonly onKeep: () => void;
  readonly onCommit: () => void;
}

function SkipConfirm({ onKeep, onCommit }: SkipConfirmProps) {
  return (
    <>
      <Scrim opacity={0.6} />
      <div
        className="absolute ps-modal-rise"
        role="dialog"
        aria-label="Skip tutorial?"
        style={{
          left: 32,
          right: 32,
          top: '40%',
          transform: 'translateY(-50%)',
          background: 'var(--ps-paper)',
          borderRadius: 18,
          padding: '24px 22px 20px',
          boxShadow: '0 16px 40px rgba(30,15,5,0.5)',
          zIndex: 25,
        }}
      >
        <div
          className="font-serif"
          style={{
            fontSize: 22,
            fontWeight: 600,
            color: 'var(--ps-ink)',
            lineHeight: 1.2,
            letterSpacing: '-0.01em',
            marginBottom: 8,
          }}
        >
          Skip tutorial?
        </div>
        <div style={{ fontSize: 13, color: 'var(--ps-ink-soft)', lineHeight: 1.5, marginBottom: 20 }}>
          You can replay it any time from Settings.
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onKeep}
            className="flex-1 font-sans active:scale-[0.98] transition-transform"
            style={{
              padding: 12,
              background: 'transparent',
              border: '1.5px solid rgba(42,39,34,0.22)',
              borderRadius: 12,
              fontSize: 14,
              fontWeight: 500,
              color: 'var(--ps-ink)',
            }}
          >
            Keep learning
          </button>
          <button
            type="button"
            onClick={onCommit}
            className="flex-1 font-sans active:scale-[0.98] transition-transform"
            style={{
              padding: 12,
              background: '#2a2722',
              color: '#ede6d8',
              border: 'none',
              borderRadius: 12,
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Skip
          </button>
        </div>
      </div>
    </>
  );
}

