import { useEffect } from 'react';
import { TIERS } from '../../game/domain/tiers';
import { HDIcon } from '../components/HDIcon';
import { MonoLabel } from '../components/MonoLabel';

interface TierAdvanceProps {
  readonly fromStop: number;
  readonly toStop: number;
  readonly onContinue: () => void;
  readonly onSkip: () => void;
}

export function TierAdvance({ toStop, onContinue, onSkip }: TierAdvanceProps) {
  const next = TIERS[toStop]!;

  useEffect(() => {
    const t = window.setTimeout(() => onContinue(), 4800);
    return () => window.clearTimeout(t);
  }, [onContinue]);

  return (
    <main
      className="workbench-surface relative h-screen w-full overflow-hidden pt-safe pb-safe"
      onClick={onSkip}
      role="button"
      aria-label="Tap to continue"
    >
      <div
        className="absolute flex flex-col items-center text-center"
        style={{ left: 32, right: 32, top: '28%' }}
      >
        <MonoLabel size={11}>New Chapter</MonoLabel>
        <h1
          className="font-serif ps-modal-rise"
          style={{
            fontSize: 56,
            fontWeight: 500,
            color: 'var(--ps-ink)',
            margin: '12px 0 8px',
            letterSpacing: -1,
            lineHeight: 0.95,
          }}
        >
          {next.label}
        </h1>
        <div
          className="font-serif italic"
          style={{ fontSize: 17, color: 'var(--ps-ink-soft)', maxWidth: 280 }}
        >
          {next.flavor}
        </div>
        <div style={{ marginTop: 40 }}>
          <HDIcon name="star" size={42} stroke="var(--paint-gold)" />
        </div>
      </div>
      <div className="absolute" style={{ bottom: 48, left: 0, right: 0, textAlign: 'center' }}>
        <MonoLabel size={10}>Tap anywhere to begin</MonoLabel>
      </div>
    </main>
  );
}
