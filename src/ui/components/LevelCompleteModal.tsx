import { HDIcon } from './HDIcon';
import type { Stars } from '../../game/domain/stars';

interface LevelCompleteModalProps {
  readonly moves: number;
  readonly bestMoves: number | null;
  readonly stars: Stars;
  readonly hasNext: boolean;
  readonly onNext: () => void;
  readonly onReplay: () => void;
  readonly onLevels: () => void;
}

export function LevelCompleteModal({
  moves,
  bestMoves,
  stars,
  hasNext,
  onNext,
  onReplay,
  onLevels,
}: LevelCompleteModalProps) {
  return (
    <>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'rgba(30, 20, 10, 0.35)', animation: 'ps-modal-rise-kf 320ms ease-out both' }}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-label="Level complete"
        className="ps-modal-rise absolute left-0 right-0 bottom-0 flex flex-col items-center"
        style={{
          background: 'linear-gradient(180deg, #f4ecda 0%, #ead9b8 100%)',
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          padding: '32px 28px 36px',
          boxShadow: '0 -8px 30px rgba(30,15,5,0.3)',
          maxHeight: '62%',
        }}
      >
        <div
          style={{
            width: 44,
            height: 4,
            background: 'rgba(42,39,34,0.18)',
            borderRadius: 2,
            marginBottom: 20,
          }}
        />
        <div
          className="font-mono"
          style={{
            fontSize: 11,
            letterSpacing: '0.16em',
            color: 'var(--ps-ink-mute)',
            textTransform: 'uppercase',
          }}
        >
          Solved
        </div>
        <div
          className="font-serif"
          style={{ fontSize: 42, fontWeight: 500, color: 'var(--paint-gold)', marginTop: 4, lineHeight: 1 }}
        >
          in {moves} move{moves === 1 ? '' : 's'}
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 24 }}>
          {[0, 1, 2].map(i => {
            const earned = i < stars;
            return (
              <HDIcon
                key={i}
                name="star"
                size={52}
                stroke={earned ? 'var(--paint-gold)' : 'var(--paint-gold-faint)'}
                fill={earned ? 'var(--paint-gold)' : 'none'}
                strokeWidth={1.8}
              />
            );
          })}
        </div>
        {bestMoves !== null ? (
          <div className="font-serif" style={{ fontSize: 14, color: 'var(--ps-ink-soft)', marginTop: 14 }}>
            Best:{' '}
            <span className="tabular-nums" style={{ fontWeight: 600 }}>
              {bestMoves} move{bestMoves === 1 ? '' : 's'}
            </span>
          </div>
        ) : null}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10, marginTop: 28 }}>
          <button
            type="button"
            onClick={hasNext ? onNext : onLevels}
            className="font-serif active:scale-[0.98] transition-transform"
            style={{
              width: '100%',
              padding: 16,
              background: '#2a2722',
              color: '#ede6d8',
              border: 'none',
              borderRadius: 14,
              fontSize: 17,
              fontWeight: 600,
              boxShadow:
                '0 6px 14px rgba(30,15,5,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
            }}
          >
            {hasNext ? 'Next Level' : 'Level Select'}
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="font-sans active:scale-[0.98] transition-transform"
            style={{
              width: '100%',
              padding: 14,
              background: 'transparent',
              color: 'var(--ps-ink)',
              border: '1.5px solid rgba(42,39,34,0.25)',
              borderRadius: 14,
              fontSize: 15,
              fontWeight: 500,
            }}
          >
            Replay
          </button>
          <button
            type="button"
            onClick={onLevels}
            className="font-sans"
            style={{
              background: 'transparent',
              color: 'var(--ps-ink-mute)',
              border: 'none',
              fontSize: 13,
              fontWeight: 500,
              padding: 6,
              textDecoration: 'underline',
              textDecorationColor: 'rgba(122,110,94,0.4)',
            }}
          >
            Level Select
          </button>
        </div>
      </div>
    </>
  );
}
