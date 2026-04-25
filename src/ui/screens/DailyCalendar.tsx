import { useCallback, useRef, useState, type CSSProperties } from 'react';
import {
  dayNumberFromKey,
  monthCalendar,
  todayKey,
} from '../../game/domain/daily';
import { adProvider } from '../../storage/ads';
import type { SavedGameState, StoredDailyProgress } from '../../storage/gameState';
import { trackEvent } from '../../telemetry/analytics';
import { BobrCameo } from '../components/BobrCameo';
import { Header, IconButton } from '../components/Header';
import { HDIcon } from '../components/HDIcon';
import { MonoLabel } from '../components/MonoLabel';
import { StarRow } from '../components/StarRow';
import { StreakBadge } from '../components/StreakBadge';

interface DailyCalendarProps {
  readonly state: SavedGameState;
  readonly onBack: () => void;
  readonly onPlayDay: (dayKey: string) => void;
}

type DayStatus = 'today' | 'past-played' | 'past-locked' | 'future' | 'outside';

function classifyDay(key: string | null, today: string, played: boolean): DayStatus {
  if (key === null) return 'outside';
  if (key === today) return 'today';
  if (key > today) return 'future';
  return played ? 'past-played' : 'past-locked';
}

export function DailyCalendar({ state, onBack, onPlayDay }: DailyCalendarProps) {
  const today = todayKey();
  const cal = monthCalendar(new Date());
  const [adPromptFor, setAdPromptFor] = useState<string | null>(null);
  const [adNote, setAdNote] = useState<string | null>(null);
  const [adBusy, setAdBusy] = useState(false);
  const noteTimer = useRef<number | null>(null);

  const flashNote = useCallback((msg: string) => {
    setAdNote(msg);
    if (noteTimer.current !== null) window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setAdNote(null), 2400);
  }, []);

  const handleTap = useCallback(
    (key: string | null) => {
      if (!key) return;
      if (key > today) return;
      if (key === today) {
        onPlayDay(key);
        return;
      }
      const played = state.daily[key] !== undefined;
      if (played) {
        onPlayDay(key);
        return;
      }
      setAdPromptFor(key);
    },
    [today, state.daily, onPlayDay],
  );

  const watchAd = useCallback(async () => {
    if (!adPromptFor || adBusy) return;
    setAdBusy(true);
    try {
      const outcome = await adProvider.showRewardedAd('past-daily');
      trackEvent({ kind: 'daily_ad', dayKey: adPromptFor, outcome });
      const target = adPromptFor;
      setAdPromptFor(null);
      if (outcome === 'granted') {
        onPlayDay(target);
      } else {
        flashNote('No ad available right now.');
      }
    } finally {
      setAdBusy(false);
    }
  }, [adPromptFor, adBusy, onPlayDay, flashNote]);

  return (
    <main className="workbench-surface relative h-screen w-full overflow-hidden pt-safe pb-safe">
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
            }}
          >
            Daily
          </div>
        }
        right={state.streak.current > 0 ? <StreakBadge days={state.streak.current} /> : <span />}
      />

      <div
        className="flex items-baseline justify-between"
        style={{ padding: '4px 24px 10px' }}
      >
        <div
          className="font-serif"
          style={{
            fontSize: 24,
            fontWeight: 600,
            color: 'var(--ps-ink)',
            fontVariationSettings: '"SOFT" 100, "WONK" 1',
            letterSpacing: '-0.01em',
          }}
        >
          {cal.monthName} <span style={{ color: 'var(--ps-ink-mute)' }}>{cal.year}</span>
        </div>
        <MonoLabel size={10}>Best streak · {state.streak.best}</MonoLabel>
      </div>

      <div style={{ padding: '0 16px' }}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 6 }}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <div
              key={i}
              className="font-mono text-center"
              style={{
                fontSize: 10,
                letterSpacing: '0.16em',
                color: i >= 5 ? 'var(--paint-gold-deep)' : 'var(--ps-ink-mute)',
                textTransform: 'uppercase',
              }}
            >
              {d}
            </div>
          ))}
        </div>

        <div className="grid" style={{ gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
          {cal.weeks.flat().map((k, i) => (
            <DayCell
              key={i}
              dayKey={k}
              status={classifyDay(k, today, k ? state.daily[k] !== undefined : false)}
              progress={k ? state.daily[k] : undefined}
              onTap={() => handleTap(k)}
            />
          ))}
        </div>

        <div className="text-center" style={{ marginTop: 22 }}>
          <MonoLabel size={10} color="var(--ps-ink-mute)">
            Tap today's puzzle — past days unlock with a short ad
          </MonoLabel>
        </div>
      </div>

      <div
        className="absolute pointer-events-auto"
        style={{ right: 12, bottom: 16, zIndex: 3 }}
      >
        <BobrCameo size={76} pose="peek" cheering={state.streak.current >= 5} />
      </div>

      {adNote ? (
        <div
          role="status"
          className="absolute left-0 right-0 flex justify-center pointer-events-none"
          style={{ bottom: 24 }}
        >
          <div
            className="font-sans"
            style={{
              background: '#2a2722',
              color: 'var(--ps-paper)',
              padding: '8px 14px',
              borderRadius: 12,
              fontSize: 12,
            }}
          >
            {adNote}
          </div>
        </div>
      ) : null}

      {adPromptFor ? (
        <AdPrompt
          dayKey={adPromptFor}
          busy={adBusy}
          onWatch={() => void watchAd()}
          onCancel={() => setAdPromptFor(null)}
        />
      ) : null}
    </main>
  );
}

interface DayCellProps {
  readonly dayKey: string | null;
  readonly status: DayStatus;
  readonly progress: StoredDailyProgress | undefined;
  readonly onTap: () => void;
}

const cellBase: CSSProperties = {
  position: 'relative',
  aspectRatio: '1',
  borderRadius: 10,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 2,
  cursor: 'pointer',
  userSelect: 'none',
  padding: 2,
  transition: 'background 180ms ease-out, border-color 180ms ease-out',
};

function DayCell({ dayKey, status, progress, onTap }: DayCellProps) {
  if (status === 'outside') {
    return <div aria-hidden="true" style={{ ...cellBase, background: 'transparent', border: 'none', cursor: 'default' }} />;
  }

  const n = dayKey ? dayNumberFromKey(dayKey) : 0;
  const numberStyle: CSSProperties = {
    fontSize: 15,
    fontWeight: 700,
    lineHeight: 1,
    fontVariationSettings: '"SOFT" 100, "WONK" 1',
    letterSpacing: '-0.02em',
  };

  if (status === 'future') {
    return (
      <div
        aria-label={`${dayKey} — not yet available`}
        style={{
          ...cellBase,
          background: 'transparent',
          border: '1.5px dashed var(--ps-rule-soft)',
          color: 'var(--ps-ink-fade)',
          opacity: 0.55,
          cursor: 'default',
        }}
      >
        <span className="font-serif tabular-nums" style={numberStyle}>
          {n}
        </span>
      </div>
    );
  }

  if (status === 'today') {
    return (
      <button
        type="button"
        onClick={onTap}
        aria-label={`Play today's daily (${dayKey})`}
        className="active:scale-[0.96]"
        style={{
          ...cellBase,
          background: '#2a2722',
          color: 'var(--ps-paper)',
          border: '2px solid var(--paint-gold)',
          boxShadow:
            '0 4px 10px rgba(30,15,5,0.3), 0 0 0 4px rgba(212,169,97,0.22)',
          animation: 'ps-tile-pulse 2600ms ease-in-out infinite',
        }}
      >
        <span className="font-serif tabular-nums" style={{ ...numberStyle, fontSize: 17 }}>
          {n}
        </span>
        {progress ? (
          <StarRow earned={progress.stars} size={8} gap={1.5} />
        ) : (
          <MonoLabel size={7} color="var(--paint-gold-soft)">
            today
          </MonoLabel>
        )}
      </button>
    );
  }

  if (status === 'past-played') {
    return (
      <button
        type="button"
        onClick={onTap}
        aria-label={`Replay ${dayKey}, ${progress?.stars ?? 0} stars`}
        className="active:scale-[0.96]"
        style={{
          ...cellBase,
          background: 'rgba(255,248,232,0.78)',
          border: '1.5px solid var(--ps-rule)',
          color: 'var(--ps-ink)',
          boxShadow: '0 2px 4px rgba(60,40,20,0.08)',
        }}
      >
        <span className="font-serif tabular-nums" style={numberStyle}>
          {n}
        </span>
        <StarRow earned={progress?.stars ?? 0} size={8} gap={1.5} />
      </button>
    );
  }

  // past-locked
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label={`Past daily ${dayKey} — unlock with an ad`}
      className="active:scale-[0.96]"
      style={{
        ...cellBase,
        background: 'rgba(255,248,232,0.32)',
        border: '1.5px dashed var(--paint-gold-faint)',
        color: 'var(--ps-ink-soft)',
      }}
    >
      <span className="font-serif tabular-nums" style={numberStyle}>
        {n}
      </span>
      <HDIcon name="lock" size={10} stroke="var(--ps-ink-mute)" strokeWidth={1.6} />
    </button>
  );
}

interface AdPromptProps {
  readonly dayKey: string;
  readonly busy: boolean;
  readonly onWatch: () => void;
  readonly onCancel: () => void;
}

function AdPrompt({ dayKey, busy, onWatch, onCancel }: AdPromptProps) {
  const date = new Date(dayKey);
  const human = date.toLocaleDateString('en', { month: 'long', day: 'numeric' });
  return (
    <>
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(45, 28, 14, 0.6)', zIndex: 20 }}
        aria-hidden="true"
        onClick={busy ? undefined : onCancel}
      />
      <div
        role="dialog"
        aria-label="Unlock past daily"
        className="absolute ps-modal-rise"
        style={{
          left: 32,
          right: 32,
          top: '36%',
          transform: 'translateY(-50%)',
          background: 'var(--ps-paper)',
          borderRadius: 18,
          padding: '22px 22px 20px',
          boxShadow: '0 16px 40px rgba(30,15,5,0.5)',
          zIndex: 25,
        }}
      >
        <MonoLabel size={10}>Past daily</MonoLabel>
        <div
          className="font-serif"
          style={{
            fontSize: 22,
            fontWeight: 600,
            color: 'var(--ps-ink)',
            lineHeight: 1.2,
            letterSpacing: '-0.01em',
            margin: '6px 0 8px',
          }}
        >
          Play {human}?
        </div>
        <div style={{ fontSize: 13, color: 'var(--ps-ink-soft)', lineHeight: 1.5, marginBottom: 18 }}>
          Watch a short ad to unlock this puzzle. It won't count toward your streak.
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="flex-1 font-sans active:scale-[0.98] transition-transform disabled:opacity-50"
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
            Cancel
          </button>
          <button
            type="button"
            onClick={onWatch}
            disabled={busy}
            className="flex-1 font-sans active:scale-[0.98] transition-transform disabled:opacity-60"
            style={{
              padding: 12,
              background: '#2a2722',
              color: 'var(--ps-paper)',
              border: 'none',
              borderRadius: 12,
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {busy ? 'Loading…' : 'Watch ad'}
          </button>
        </div>
      </div>
    </>
  );
}
