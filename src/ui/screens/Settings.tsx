import { useState } from 'react';
import { Header, IconButton } from '../components/Header';
import { HDIcon, type HDIconName } from '../components/HDIcon';
import { MonoLabel } from '../components/MonoLabel';

interface SettingsProps {
  readonly darkMode: boolean;
  readonly onToggleDark: (on: boolean) => void;
  readonly onBack: () => void;
  readonly onResetProgress: () => void;
  readonly onReplayTutorial: () => void;
}

export function Settings({
  darkMode,
  onToggleDark,
  onBack,
  onResetProgress,
  onReplayTutorial,
}: SettingsProps) {
  const [haptics, setHaptics] = useState(true);
  const [sound, setSound] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <main className="workbench-surface relative h-screen w-full overflow-hidden pt-safe pb-safe">
      <Header
        left={
          <IconButton label="Back" onClick={onBack}>
            <HDIcon name="back" size={22} stroke="var(--ps-ink)" />
          </IconButton>
        }
        center={
          <div className="font-serif" style={{ fontSize: 22, fontWeight: 600, color: 'var(--ps-ink)' }}>
            Settings
          </div>
        }
      />

      <div style={{ padding: '8px 24px 24px' }}>
        <SectionLabel>Display</SectionLabel>
        <Row
          icon="moon"
          title="Dark mode"
          sub="Evening at the workbench"
          right={<Toggle on={darkMode} onChange={onToggleDark} />}
        />

        <SectionLabel marginTop>Feel</SectionLabel>
        <Row
          icon="haptic"
          title="Haptics"
          sub="Feel a tap when you pour"
          right={<Toggle on={haptics} onChange={setHaptics} />}
        />
        <Row
          icon="volume"
          title="Sound"
          sub="Quiet clinks and pours"
          right={<Toggle on={sound} onChange={setSound} />}
        />

        <SectionLabel marginTop>Learn</SectionLabel>
        <Row
          icon="hint"
          title="Replay tutorial"
          sub="Walk through the basics again"
          right={<HDIcon name="chev" size={18} stroke="var(--ps-ink-mute)" />}
          onClick={onReplayTutorial}
        />

        <SectionLabel marginTop>Data</SectionLabel>
        <Row
          icon="reset"
          title="Restart progress"
          sub={confirmReset ? 'Tap again to confirm' : 'Clears all completed levels'}
          right={<HDIcon name="chev" size={18} stroke="var(--ps-ink-mute)" />}
          onClick={() => {
            if (!confirmReset) {
              setConfirmReset(true);
              window.setTimeout(() => setConfirmReset(false), 3200);
              return;
            }
            onResetProgress();
            setConfirmReset(false);
          }}
          highlight={confirmReset}
        />
      </div>

      <div className="absolute text-center" style={{ bottom: 32, left: 0, right: 0 }}>
        <div className="font-serif" style={{ fontSize: 13, color: 'var(--ps-ink-mute)' }}>
          PaintSort · v0.1.0
        </div>
        <div style={{ marginTop: 2 }}>
          <MonoLabel size={10} color="var(--ps-ink-fade)">
            Made slowly · Studio of Three
          </MonoLabel>
        </div>
      </div>
    </main>
  );
}

function SectionLabel({ children, marginTop }: { children: string; marginTop?: boolean }) {
  return (
    <div style={{ marginTop: marginTop ? 22 : 0, marginBottom: 6 }}>
      <MonoLabel size={10}>{children}</MonoLabel>
    </div>
  );
}

interface RowProps {
  readonly icon: HDIconName;
  readonly title: string;
  readonly sub?: string;
  readonly right?: React.ReactNode;
  readonly onClick?: () => void;
  readonly highlight?: boolean;
}

function Row({ icon, title, sub, right, onClick, highlight }: RowProps) {
  const content = (
    <>
      <div style={{ width: 34, display: 'flex', justifyContent: 'center' }}>
        <HDIcon name={icon} size={22} stroke={highlight ? 'var(--paint-gold)' : 'var(--ps-ink)'} />
      </div>
      <div style={{ flex: 1 }}>
        <div
          className="font-serif"
          style={{
            fontSize: 16,
            fontWeight: 600,
            color: highlight ? 'var(--paint-gold)' : 'var(--ps-ink)',
          }}
        >
          {title}
        </div>
        {sub ? (
          <div style={{ fontSize: 12, color: 'var(--ps-ink-mute)', marginTop: 2 }}>{sub}</div>
        ) : null}
      </div>
      {right}
    </>
  );
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-4 text-left active:scale-[0.99] transition-transform"
        style={{
          padding: '16px 0',
          borderBottom: '1px solid var(--ps-rule)',
          background: 'transparent',
          border: 'none',
          borderBottomColor: 'var(--ps-rule)',
          borderBottomStyle: 'solid',
          borderBottomWidth: 1,
        }}
      >
        {content}
      </button>
    );
  }
  return (
    <div
      className="flex items-center gap-4"
      style={{ padding: '16px 0', borderBottom: '1px solid var(--ps-rule)' }}
    >
      {content}
    </div>
  );
}

interface ToggleProps {
  readonly on: boolean;
  readonly onChange: (on: boolean) => void;
}

function Toggle({ on, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      style={{
        width: 48,
        height: 28,
        borderRadius: 14,
        background: on ? 'var(--paint-gold)' : 'rgba(42,39,34,0.2)',
        position: 'relative',
        border: 'none',
        transition: 'background 180ms ease-out',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 3,
          left: on ? 23 : 3,
          width: 22,
          height: 22,
          borderRadius: 11,
          background: '#fff8e8',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          transition: 'left 180ms ease-out',
        }}
      />
    </button>
  );
}
